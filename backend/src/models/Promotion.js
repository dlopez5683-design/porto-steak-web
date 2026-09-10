const mongoose = require('mongoose');


const promotionItemSchema =
    new mongoose.Schema(
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                required: true
            },

            productCode: {
                type: String,
                required: true
            },

            productName: {
                type: String,
                required: true
            },

            unit: {
                type: String,
                enum: [
                    'kg',
                    'lb',
                    'unidad',
                    'paquete'
                ],
                required: true
            },

            quantity: {
                type: Number,
                required: true,
                min: 0.001
            },

            baseUnitPrice: {
                type: Number,
                required: true,
                min: 0
            },

            subtotal: {
                type: Number,
                required: true,
                min: 0
            }
        },
        {
            _id: false
        }
    );


const promotionSchema =
    new mongoose.Schema(
        {
            code: {
                type: String,
                required: true,
                unique: true,
                uppercase: true,
                trim: true,
                index: true
            },

            title: {
                type: String,
                required: [
                    true,
                    'El título de la promoción es obligatorio'
                ],
                trim: true,
                maxlength: 150
            },

            description: {
                type: String,
                trim: true,
                maxlength: 1000,
                default: ''
            },

            type: {
                type: String,
                enum: [
                    'PERCENTAGE',
                    'FIXED_PRICE',
                    'COMBO'
                ],
                required: true
            },

            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                default: null
            },

            basePrice: {
                type: Number,
                required: true,
                min: 0
            },

            discountPercentage: {
                type: Number,
                min: 0,
                max: 100,
                default: null
            },

            promotionalPrice: {
                type: Number,
                required: true,
                min: 0
            },

            items: {
                type: [promotionItemSchema],
                default: []
            },

            startDate: {
                type: Date,
                required: true
            },

            endDate: {
                type: Date,
                required: true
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
            },

            createdBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true
            }
        },
        {
            timestamps: true
        }
    );


promotionSchema.index({
    active: 1,
    publicVisible: 1,
    startDate: 1,
    endDate: 1
});


module.exports =
    mongoose.model(
        'Promotion',
        promotionSchema
    );