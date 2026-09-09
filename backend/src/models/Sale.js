const mongoose = require('mongoose');


const saleItemSchema =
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

            unitPrice: {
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


const customerSchema =
    new mongoose.Schema(
        {
            name: {
                type: String,
                trim: true,
                default: ''
            },

            identification: {
                type: String,
                trim: true,
                default: ''
            },

            phone: {
                type: String,
                trim: true,
                default: ''
            }
        },
        {
            _id: false
        }
    );


const saleSchema =
    new mongoose.Schema(
        {
            saleNumber: {
                type: String,
                required: true,
                unique: true,
                index: true
            },

            customer: {
                type: customerSchema,
                default: null
            },

            saleDate: {
                type: Date,
                default: Date.now,
                required: true
            },

            items: {
                type: [saleItemSchema],

                validate: [
                    value =>
                        Array.isArray(value) &&
                        value.length > 0,

                    'La venta debe contener al menos un producto'
                ]
            },

            subtotal: {
                type: Number,
                required: true,
                min: 0
            },

            taxes: {
                type: Number,
                default: 0,
                min: 0
            },

            discount: {
                type: Number,
                default: 0,
                min: 0
            },

            total: {
                type: Number,
                required: true,
                min: 0
            },

            paymentMethod: {
                type: String,

                enum: [
                    'CASH',
                    'TRANSFER',
                    'CARD',
                    'CREDIT',
                    'OTHER'
                ],

                default: 'CASH'
            },

            paymentStatus: {
                type: String,

                enum: [
                    'PAID',
                    'PENDING',
                    'PARTIAL'
                ],

                default: 'PAID'
            },

            notes: {
                type: String,
                trim: true,
                maxlength: 1000,
                default: ''
            },

            status: {
                type: String,

                enum: [
                    'CONFIRMED',
                    'CANCELLED'
                ],

                default: 'CONFIRMED'
            },

            createdBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true
            },

            cancelledAt: {
                type: Date,
                default: null
            },

            cancelledBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                default: null
            },

            cancellationReason: {
                type: String,
                trim: true,
                default: ''
            }
        },
        {
            timestamps: true
        }
    );


saleSchema.index({
    saleDate: -1
});


module.exports =
    mongoose.model(
        'Sale',
        saleSchema
    );