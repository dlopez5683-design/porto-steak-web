const mongoose = require("mongoose");

const Promotion = require("../models/Promotion");

const {
  createPromotion,
  updatePromotion,
} = require("../services/promotionService");

const { getPromotionStatus } = require("../utils/promotionUtils");

const { getCurrentStock } = require("../services/inventoryService");

// crear promocion

const create = async (req, res) => {
  try {
    const promotion = await createPromotion(req.body, req.user.id);

    return res.status(201).json({
      success: true,

      message: "Promoción creada correctamente",

      promotion,
    });
  } catch (error) {
    console.error("Error creando promoción:", error);

    return res.status(error.statusCode || 500).json({
      success: false,

      message: error.message || "Error interno del servidor",

      details: error.details || null,
    });
  }
};

//consultar promociones administrativas

const getPromotions = async (req, res) => {
  try {
    const promotions = await Promotion.find()

      .populate("product", "code name unit salePrice active publicVisible")

      .populate(
        "items.product",
        "code name unit salePrice active publicVisible",
      )

      .populate("createdBy", "name email role")

      .sort({
        createdAt: -1,
      });

    const result = promotions.map((promotion) => ({
      ...promotion.toObject(),

      lifecycleStatus: getPromotionStatus(promotion),
    }));

    return res.status(200).json({
      success: true,

      total: result.length,

      promotions: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error interno del servidor",
    });
  }
};

//consultar promociones por id

const getPromotionById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,

        message: "ID de promoción no válido",
      });
    }

    const promotion = await Promotion.findById(id)

      .populate("product", "code name unit salePrice active publicVisible")

      .populate(
        "items.product",
        "code name unit salePrice active publicVisible",
      )

      .populate("createdBy", "name email role");

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: "Promoción no encontrada",
      });
    }

    return res.status(200).json({
      success: true,

      promotion: {
        ...promotion.toObject(),

        lifecycleStatus: getPromotionStatus(promotion),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error interno del servidor",
    });
  }
};

//actualizacion de promocion

const update = async (req, res) => {
  try {
    const promotion = await updatePromotion(req.params.id, req.body);

    return res.status(200).json({
      success: true,

      message: "Promoción actualizada correctamente",

      promotion,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,

      message: error.message || "Error interno del servidor",
    });
  }
};

//sofdeleteo de promocion

const deactivate = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "ID de promoción no válido",
      });
    }

    const promotion = await Promotion.findById(id);

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: "Promoción no encontrada",
      });
    }

    promotion.active = false;

    await promotion.save();

    return res.status(200).json({
      success: true,

      message: "Promoción desactivada correctamente",

      promotion,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error interno del servidor",
    });
  }
};

//Crear consulta publica

const getPublicPromotions = async (req, res) => {
  try {
    const now = new Date();

    const promotions = await Promotion.find({
      active: true,

      publicVisible: true,

      startDate: {
        $lte: now,
      },

      endDate: {
        $gte: now,
      },
    })

      .populate(
        "product",
        "code name description unit salePrice imageUrl active publicVisible",
      )

      .populate(
        "items.product",
        "code name description unit salePrice imageUrl active publicVisible",
      )

      .sort({
        startDate: -1,
      });
    const publicPromotions = [];

    for (const promotion of promotions) {
      if (promotion.type === "COMBO") {
        const validProducts = promotion.items.every(
          (item) =>
            item.product && item.product.active && item.product.publicVisible,
        );

        if (!validProducts) {
          continue;
        }

        const availabilityItems = [];

        for (const item of promotion.items) {
          const stock = await getCurrentStock(item.product._id);

          availabilityItems.push({
            product: item.product._id,

            name: item.product.name,

            required: item.quantity,

            stock,

            available: stock >= item.quantity,
          });
        }

        publicPromotions.push({
          ...promotion.toObject(),

          lifecycleStatus: "ACTIVE",

          available: availabilityItems.every((item) => item.available),

          availabilityItems,
        });

        continue;
      }
      if (
        !promotion.product ||
        !promotion.product.active ||
        !promotion.product.publicVisible
      ) {
        continue;
      }

      const stock = await getCurrentStock(promotion.product._id);

      publicPromotions.push({
        ...promotion.toObject(),

        lifecycleStatus: "ACTIVE",

        available: stock > 0,

        currentStock: stock,
      });
    }

    return res.status(200).json({
      success: true,

      total: publicPromotions.length,

      promotions: publicPromotions,
    });
  } catch (error) {
    console.error("Error consultando promociones públicas:", error);

    return res.status(500).json({
      success: false,
      message: "Error interno del servidor",
    });
  }
};
module.exports = {
  create,
  getPromotions,
  getPromotionById,
  update,
  deactivate,
  getPublicPromotions,
};
