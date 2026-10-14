const mongoose = require("mongoose");

const inventoryMovementSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "El producto es obligatorio"],
      index: true,
    },

    type: {
      type: String,
      enum: [
        "PURCHASE",
        "PURCHASE_REVERSAL",
        "SALE",
        "SALE_REVERSAL",
        "WASTE",
        "ADJUSTMENT_IN",
        "ADJUSTMENT_OUT",
        "RETURN",
      ],
      required: [true, "El tipo de movimiento es obligatorio"],
      index: true,
    },

    quantity: {
      type: Number,
      required: [true, "La cantidad es obligatoria"],
      min: [0.001, "La cantidad debe ser mayor que cero"],
    },

    unit: {
      type: String,
      enum: ["kg", "lb", "unidad", "paquete"],
      required: true,
    },

    stockBefore: {
      type: Number,
      required: true,
      min: 0,
    },

    stockAfter: {
      type: Number,
      required: true,
      min: 0,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    source: {
      type: String,
      enum: ["MANUAL", "PURCHASE", "SALE", "SYSTEM"],
      default: "MANUAL",
      index: true,
    },

    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

inventoryMovementSchema.index({
  product: 1,
  createdAt: -1,
});

inventoryMovementSchema.index({
    source: 1,
    referenceId: 1
});

module.exports = mongoose.model("InventoryMovement", inventoryMovementSchema);
