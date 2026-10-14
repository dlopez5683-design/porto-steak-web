const mongoose = require("mongoose");

const Product = require("../models/Product");

const Promotion = require("../models/Promotion");

const {
  roundMoney,
  generatePromotionCode,
} = require("../utils/promotionUtils");

//crear funcion

const serviceError = (message, statusCode = 400, details = null) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  error.details = details;

  return error;
};

// validar fechas
const validateDates = (startDate, endDate) => {
  const start = new Date(startDate);

  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw serviceError("Las fechas de la promoción no son válidas", 400);
  }

  if (end <= start) {
    throw serviceError(
      "La fecha final debe ser posterior a la fecha inicial",
      400,
    );
  }

  return {
    start,
    end,
  };
};

//crear normalizacion de promocion

const buildPromotionData = async (data) => {
  const {
    title,
    description = "",
    type,
    product,
    discountPercentage,
    promotionalPrice,
    items = [],
    startDate,
    endDate,
    imageUrl = "",
    publicVisible = true,
    active = true,
  } = data;

  if (!title) {
    throw serviceError("El título de la promoción es obligatorio", 400);
  }

  if (!["PERCENTAGE", "FIXED_PRICE", "COMBO"].includes(type)) {
    throw serviceError("Tipo de promoción no válido", 400);
  }

  const { start, end } = validateDates(startDate, endDate);

  //procesar promocion por porcentaje

  if (type === "PERCENTAGE") {
    if (!mongoose.Types.ObjectId.isValid(product)) {
      throw serviceError("ID de producto no válido", 400);
    }

    const productExists = await Product.findOne({
      _id: product,
      active: true,
    });

    if (!productExists) {
      throw serviceError("Producto no encontrado o desactivado", 404);
    }

    const percentage = Number(discountPercentage);

    if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) {
      throw serviceError(
        "El porcentaje debe ser mayor que 0 y menor o igual que 100",
        400,
      );
    }

    const basePrice = roundMoney(productExists.salePrice);

    const finalPrice = roundMoney(basePrice * (1 - percentage / 100));

    return {
      title,
      description,
      type,

      product: productExists._id,

      basePrice,

      discountPercentage: percentage,

      promotionalPrice: finalPrice,

      items: [],

      startDate: start,

      endDate: end,

      imageUrl,
      publicVisible,
      active,
    };
  }

  //precio fijo

  if (type === "FIXED_PRICE") {
    if (!mongoose.Types.ObjectId.isValid(product)) {
      throw serviceError("ID de producto no válido", 400);
    }

    const productExists = await Product.findOne({
      _id: product,
      active: true,
    });

    if (!productExists) {
      throw serviceError("Producto no encontrado o desactivado", 404);
    }

    const basePrice = roundMoney(productExists.salePrice);

    const finalPrice = roundMoney(Number(promotionalPrice));

    if (
      !Number.isFinite(finalPrice) ||
      finalPrice < 0 ||
      finalPrice >= basePrice
    ) {
      throw serviceError(
        "El precio promocional debe ser menor que el precio normal",
        400,
      );
    }

    const percentage = roundMoney(((basePrice - finalPrice) / basePrice) * 100);

    return {
      title,
      description,
      type,

      product: productExists._id,

      basePrice,

      discountPercentage: percentage,

      promotionalPrice: finalPrice,

      items: [],

      startDate: start,

      endDate: end,

      imageUrl,
      publicVisible,
      active,
    };
  }

  //combos

  if (!Array.isArray(items) || items.length < 2) {
    throw serviceError("Un combo debe contener al menos dos productos", 400);
  }

  const productIds = items.map((item) => String(item.product));

  const uniqueIds = new Set(productIds);

  if (uniqueIds.size !== productIds.length) {
    throw serviceError("Un producto no puede repetirse dentro del combo", 400);
  }

  //validar productos del combo

  for (const productId of productIds) {
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      throw serviceError(
        "Uno de los productos del combo tiene un ID no válido",
        400,
      );
    }
  }

  const products = await Product.find({
    _id: {
      $in: productIds,
    },
    active: true,
  });

  if (products.length !== productIds.length) {
    throw serviceError(
      "Uno o más productos del combo no existen o están desactivados",
      400,
    );
  }

  const productMap = new Map();

  products.forEach((productItem) => {
    productMap.set(String(productItem._id), productItem);
  });

  //calcular el precio normal del combo

  const comboItems = [];

  let basePrice = 0;

  for (const item of items) {
    const productItem = productMap.get(String(item.product));

    const quantity = Number(item.quantity);

    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw serviceError(`Cantidad no válida para ${productItem.name}`, 400);
    }

    if (
      ["unidad", "paquete"].includes(productItem.unit) &&
      !Number.isInteger(quantity)
    ) {
      throw serviceError(
        `${productItem.name} debe utilizar cantidades enteras`,
        400,
      );
    }

    const unitPrice = roundMoney(productItem.salePrice);

    const subtotal = roundMoney(quantity * unitPrice);

    basePrice = roundMoney(basePrice + subtotal);

    comboItems.push({
      product: productItem._id,

      productCode: productItem.code,

      productName: productItem.name,

      unit: productItem.unit,

      quantity,

      baseUnitPrice: unitPrice,

      subtotal,
    });
  }

  //validar precio del combo

  const comboPrice = roundMoney(Number(promotionalPrice));

  if (
    !Number.isFinite(comboPrice) ||
    comboPrice <= 0 ||
    comboPrice >= basePrice
  ) {
    throw serviceError(
      "El precio del combo debe ser mayor que cero y menor que su precio normal",
      400,
    );
  }

  const percentage = roundMoney(((basePrice - comboPrice) / basePrice) * 100);

  return {
    title,
    description,
    type,

    product: null,

    basePrice,

    discountPercentage: percentage,

    promotionalPrice: comboPrice,

    items: comboItems,

    startDate: start,

    endDate: end,

    imageUrl,
    publicVisible,
    active,
  };
};

// crear promocion

const createPromotion = async (data, userId) => {
  const normalized = await buildPromotionData(data);

  const promotion = await Promotion.create({
    code: generatePromotionCode(),

    ...normalized,

    createdBy: userId,
  });

  return await Promotion.findById(promotion._id)

    .populate(
      "product",
      "code name unit salePrice imageUrl active publicVisible",
    )

    .populate(
      "items.product",
      "code name unit salePrice imageUrl active publicVisible",
    )

    .populate("createdBy", "name email role");
};

//crear actualizacion

const updatePromotion = async (promotionId, data) => {
  if (!mongoose.Types.ObjectId.isValid(promotionId)) {
    throw serviceError("ID de promoción no válido", 400);
  }

  const promotion = await Promotion.findById(promotionId);

  if (!promotion) {
    throw serviceError("Promoción no encontrada", 404);
  }

  const currentItems = promotion.items.map((item) => ({
    product: item.product,

    quantity: item.quantity,
  }));

  const mergedData = {
    title: data.title ?? promotion.title,

    description: data.description ?? promotion.description,

    type: data.type ?? promotion.type,

    product: data.product !== undefined ? data.product : promotion.product,

    discountPercentage:
      data.discountPercentage !== undefined
        ? data.discountPercentage
        : promotion.discountPercentage,

    promotionalPrice:
      data.promotionalPrice !== undefined
        ? data.promotionalPrice
        : promotion.promotionalPrice,

    items: data.items !== undefined ? data.items : currentItems,

    startDate: data.startDate ?? promotion.startDate,

    endDate: data.endDate ?? promotion.endDate,

    imageUrl: data.imageUrl ?? promotion.imageUrl,

    publicVisible:
      data.publicVisible !== undefined
        ? data.publicVisible
        : promotion.publicVisible,

    active: data.active !== undefined ? data.active : promotion.active,
  };

  const normalized = await buildPromotionData(mergedData);

  Object.assign(promotion, normalized);

  await promotion.save();

  return await Promotion.findById(promotion._id)

    .populate(
      "product",
      "code name unit salePrice imageUrl active publicVisible",
    )

    .populate(
      "items.product",
      "code name unit salePrice imageUrl active publicVisible",
    )

    .populate("createdBy", "name email role");
};

//exportar el servicio

module.exports = {
  createPromotion,
  updatePromotion,
  serviceError,
};
