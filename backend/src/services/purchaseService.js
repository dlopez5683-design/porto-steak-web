const mongoose = require("mongoose");

const Supplier = require("../models/Supplier");

const Product = require("../models/Product");

const Purchase = require("../models/Purchase");

const { registerInventoryMovement } = require("./inventoryService");

const {
  roundMoney,
  generatePurchaseNumber,
} = require("../utils/purchaseUtils");

//funcion de error

const serviceError = (message, statusCode = 400, details = null) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  error.details = details;

  return error;
};

//Crear compra transaccional

const createPurchase = async (data, userId) => {
  const session = await mongoose.startSession();

  let createdPurchase;

  try {
    await session.withTransaction(async () => {
      const {
        supplier,
        invoiceNumber,
        purchaseDate,
        items,
        taxes = 0,
        additionalCosts = 0,
        discount = 0,
        paymentMethod = "CASH",
        paymentStatus = "PAID",
        invoiceFileUrl = "",
        notes = "",
      } = data;

      if (!supplier || !items || !Array.isArray(items) || items.length === 0) {
        throw serviceError("Proveedor y productos son obligatorios", 400);
      }

      if (!mongoose.Types.ObjectId.isValid(supplier)) {
        throw serviceError("ID de proveedor no válido", 400);
      }

      const supplierExists = await Supplier.findOne({
        _id: supplier,
        active: true,
      }).session(session);

      if (!supplierExists) {
        throw serviceError("Proveedor no encontrado o desactivado", 404);
      }
      const normalizedInvoice =
        invoiceNumber && invoiceNumber.trim() ? invoiceNumber.trim() : null;

      if (normalizedInvoice) {
        const invoiceExists = await Purchase.findOne({
          supplier,
          invoiceNumber: normalizedInvoice,
        }).session(session);

        if (invoiceExists) {
          throw serviceError(
            "Ya existe una compra con ese número de factura para este proveedor",
            409,
          );
        }
      }

      //Evitar producto duplicado dentro de compra

      const productIds = items.map((item) => String(item.product));

      const uniqueProductIds = new Set(productIds);

      if (uniqueProductIds.size !== productIds.length) {
        throw serviceError(
          "Un producto no puede repetirse dentro de la misma compra",
          400,
        );
      }

      //validar productos

      for (const productId of productIds) {
        if (!mongoose.Types.ObjectId.isValid(productId)) {
          throw serviceError("Uno de los productos tiene un ID no válido", 400);
        }
      }

      const products = await Product.find({
        _id: {
          $in: productIds,
        },

        active: true,
      }).session(session);

      if (products.length !== productIds.length) {
        throw serviceError(
          "Uno o más productos no existen o están desactivados",
          400,
        );
      }

      const productMap = new Map();

      products.forEach((product) => {
        productMap.set(String(product._id), product);
      });

      // Crear detalle y calcular subtotal

      const purchaseItems = [];

      let subtotal = 0;

      for (const item of items) {
        const product = productMap.get(String(item.product));

        const quantity = Number(item.quantity);

        const unitCost = Number(item.unitCost);

        if (!Number.isFinite(quantity) || quantity <= 0) {
          throw serviceError(`Cantidad no válida para ${product.name}`, 400);
        }

        if (
          ["unidad", "paquete"].includes(product.unit) &&
          !Number.isInteger(quantity)
        ) {
          throw serviceError(
            `${product.name} debe utilizar cantidades enteras`,
            400,
          );
        }

        if (!Number.isFinite(unitCost) || unitCost < 0) {
          throw serviceError(
            `Costo unitario no válido para ${product.name}`,
            400,
          );
        }

        const itemSubtotal = roundMoney(quantity * unitCost);

        subtotal = roundMoney(subtotal + itemSubtotal);

        purchaseItems.push({
          product: product._id,

          productCode: product.code,

          productName: product.name,

          unit: product.unit,

          quantity,

          unitCost: roundMoney(unitCost),

          subtotal: itemSubtotal,
        });
      }

      //Calcular total

      const cleanTaxes = roundMoney(Number(taxes));

      const cleanAdditionalCosts = roundMoney(Number(additionalCosts));

      const cleanDiscount = roundMoney(Number(discount));

      if (cleanTaxes < 0 || cleanAdditionalCosts < 0 || cleanDiscount < 0) {
        throw serviceError(
          "Impuestos, costos adicionales y descuento no pueden ser negativos",
          400,
        );
      }

      const total = roundMoney(
        subtotal + cleanTaxes + cleanAdditionalCosts - cleanDiscount,
      );

      if (total < 0) {
        throw serviceError("El total de la compra no puede ser negativo", 400);
      }

      //Guardar la compra

      const purchaseData = {
        purchaseNumber: generatePurchaseNumber(),

        supplier,

        invoiceNumber: normalizedInvoice,

        purchaseDate: purchaseDate || new Date(),

        items: purchaseItems,

        subtotal,

        taxes: cleanTaxes,

        additionalCosts: cleanAdditionalCosts,

        discount: cleanDiscount,

        total,

        paymentMethod,

        paymentStatus,

        invoiceFileUrl,

        notes,

        status: "CONFIRMED",

        createdBy: userId,
      };

      const purchases = await Purchase.create([purchaseData], {
        session,
      });

      createdPurchase = purchases[0];

      //Generar inventario automáticamente

      for (const item of purchaseItems) {
        await registerInventoryMovement({
          productId: item.product,

          type: "PURCHASE",

          quantity: item.quantity,

          notes: `Compra ${createdPurchase.purchaseNumber}`,

          createdBy: userId,

          source: "PURCHASE",

          referenceId: createdPurchase._id,

          session,
        });
      }

      //no entendi
    });

    return await Purchase.findById(createdPurchase._id)

      .populate("supplier", "name businessName identification phone")

      .populate("createdBy", "name email role");
  } finally {
    await session.endSession();
  }
};
const cancelPurchase = async (purchaseId, userId, reason) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const purchase = await Purchase.findById(purchaseId).session(session);

      if (!purchase) {
        throw serviceError("Compra no encontrada", 404);
      }

      if (purchase.status === "CANCELLED") {
        throw serviceError("La compra ya está cancelada", 409);
      }

      for (const item of purchase.items) {
        await registerInventoryMovement({
          productId: item.product,

          type: "PURCHASE_REVERSAL",

          quantity: item.quantity,

          notes: `Cancelación de compra ${purchase.purchaseNumber}`,

          createdBy: userId,

          source: "PURCHASE",

          referenceId: purchase._id,

          session,
        });
      }

      purchase.status = "CANCELLED";

      purchase.cancelledAt = new Date();

      purchase.cancelledBy = userId;

      purchase.cancellationReason = reason || "Compra cancelada";

      await purchase.save({
        session,
      });
    });

    return await Purchase.findById(purchaseId)

      .populate("supplier", "name businessName")

      .populate("cancelledBy", "name email role");
  } finally {
    await session.endSession();
  }
};
module.exports = {
  createPurchase,
  cancelPurchase,
};
