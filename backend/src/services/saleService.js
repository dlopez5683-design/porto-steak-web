const mongoose = require("mongoose");

const Product = require("../models/Product");

const Sale = require("../models/Sale");

const { registerInventoryMovement } = require("./inventoryService");

const { roundMoney, generateSaleNumber } = require("../utils/saleUtils");

// error del servicio

const serviceError = (message, statusCode = 400, details = null) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  error.details = details;

  return error;
};

//Crear función createSale

const createSale = async (data, userId) => {
  const session = await mongoose.startSession();

  let createdSale;

  try {
    await session.withTransaction(async () => {
      const {
        customer = null,
        saleDate,
        items,
        taxes = 0,
        discount = 0,
        paymentMethod = "CASH",
        paymentStatus = "PAID",
        notes = "",
      } = data;

      if (!items || !Array.isArray(items) || items.length === 0) {
        throw serviceError("La venta debe contener al menos un producto", 400);
      }

      //Evitar productos duplicados

      const productIds = items.map((item) => String(item.product));

      const uniqueProductIds = new Set(productIds);

      if (uniqueProductIds.size !== productIds.length) {
        throw serviceError(
          "Un producto no puede repetirse dentro de la misma venta",
          400,
        );
      }

      //Validar IDs

      for (const productId of productIds) {
        if (!mongoose.Types.ObjectId.isValid(productId)) {
          throw serviceError("Uno de los productos tiene un ID no válido", 400);
        }
      }

      //Buscar productos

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

      //Construir detalle de venta

      const saleItems = [];

      let subtotal = 0;

      for (const item of items) {
        const product = productMap.get(String(item.product));

        const quantity = Number(item.quantity);

        const unitPrice =
          item.unitPrice !== undefined
            ? Number(item.unitPrice)
            : Number(product.salePrice);

        //validar cantidad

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

        //Validar precio

        if (!Number.isFinite(unitPrice) || unitPrice < 0) {
          throw serviceError(
            `Precio de venta no válido para ${product.name}`,
            400,
          );
        }
        const itemSubtotal = roundMoney(quantity * unitPrice);

        subtotal = roundMoney(subtotal + itemSubtotal);

        saleItems.push({
          product: product._id,

          productCode: product.code,

          productName: product.name,

          unit: product.unit,

          quantity,

          unitPrice: roundMoney(unitPrice),

          subtotal: itemSubtotal,
        });
      }
      const cleanTaxes = roundMoney(Number(taxes));

      const cleanDiscount = roundMoney(Number(discount));

      if (
        !Number.isFinite(cleanTaxes) ||
        !Number.isFinite(cleanDiscount) ||
        cleanTaxes < 0 ||
        cleanDiscount < 0
      ) {
        throw serviceError(
          "Impuestos y descuento deben ser valores válidos no negativos",
          400,
        );
      }

      const total = roundMoney(subtotal + cleanTaxes - cleanDiscount);

      if (total < 0) {
        throw serviceError("El total de la venta no puede ser negativo", 400);
      }
      let normalizedCustomer = null;

      if (
        customer &&
        (customer.name || customer.identification || customer.phone)
      ) {
        normalizedCustomer = {
          name: customer.name || "",

          identification: customer.identification || "",

          phone: customer.phone || "",
        };
      }
      const saleData = {
        saleNumber: generateSaleNumber(),

        customer: normalizedCustomer,

        saleDate: saleDate || new Date(),

        items: saleItems,

        subtotal,

        taxes: cleanTaxes,

        discount: cleanDiscount,

        total,

        paymentMethod,

        paymentStatus,

        notes,

        status: "CONFIRMED",

        createdBy: userId,
      };

      const sales = await Sale.create([saleData], {
        session,
      });

      createdSale = sales[0];

      for (const item of saleItems) {
        await registerInventoryMovement({
          productId: item.product,

          type: "SALE",

          quantity: item.quantity,

          notes: `Venta ${createdSale.saleNumber}`,

          createdBy: userId,

          source: "SALE",

          referenceId: createdSale._id,

          session,
        });
      }
    });
    return await Sale.findById(createdSale._id)

      .populate("createdBy", "name email role");
  } finally {
    await session.endSession();
  }
};
const cancelSale = async (saleId, userId, reason) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const sale = await Sale.findById(saleId).session(session);

      if (!sale) {
        throw serviceError("Venta no encontrada", 404);
      }

      if (sale.status === "CANCELLED") {
        throw serviceError("La venta ya está anulada", 409);
      }

      for (const item of sale.items) {
        await registerInventoryMovement({
          productId: item.product,

          type: "SALE_REVERSAL",

          quantity: item.quantity,

          notes: `Anulación de venta ${sale.saleNumber}`,

          createdBy: userId,

          source: "SALE",

          referenceId: sale._id,

          session,
        });
      }

      sale.status = "CANCELLED";

      sale.cancelledAt = new Date();

      sale.cancelledBy = userId;

      sale.cancellationReason = reason || "Venta anulada";

      await sale.save({
        session,
      });
    });

    return await Sale.findById(saleId)

      .populate("createdBy", "name email role")

      .populate("cancelledBy", "name email role");
  } finally {
    await session.endSession();
  }
};
module.exports = {
  createSale,
  cancelSale,
};
