const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: [true, 'El código del producto es obligatorio'],
            unique: true,
            uppercase: true,
            trim: true
        },

        name: {
            type: String,
            required: [true, 'El nombre del producto es obligatorio'],
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ''
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'La categoría es obligatoria']
        },

        unit: {
            type: String,
            enum: ['kg', 'lb', 'unidad', 'paquete'],
            required: true
        },

        purchasePrice: {
            type: Number,
            min: 0,
            default: 0
        },

        salePrice: {
            type: Number,
            required: true,
            min: 0
        },

        minimumStock: {
            type: Number,
            min: 0,
            default: 0
        },

        imageUrl: {
            type: String,
            trim: true,
            default: ''
        },

        publicVisible: {
            type: Boolean,
            default: true
        },

        active: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Product', productSchema);