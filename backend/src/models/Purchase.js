const mongoose =
    require('mongoose');


const purchaseItemSchema =
    new mongoose.Schema(
        {

            product: {
                type:
                    mongoose.Schema.Types.ObjectId,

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

            unitCost: {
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


const purchaseSchema =
    new mongoose.Schema(
        {

            purchaseNumber: {
                type: String,
                required: true,
                unique: true,
                index: true
            },

            supplier: {
                type:
                    mongoose.Schema.Types.ObjectId,

                ref: 'Supplier',

                required: true
            },

            invoiceNumber: {
                type: String,
                trim: true,
                default: null
            },

            purchaseDate: {
                type: Date,
                default: Date.now,
                required: true
            },

            items: {
                type: [purchaseItemSchema],

                validate: [
                    value =>
                        value.length > 0,

                    'La compra debe contener al menos un producto'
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

            additionalCosts: {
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

            invoiceFileUrl: {
                type: String,
                trim: true,
                default: ''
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

                default:
                    'CONFIRMED'
            },

            createdBy: {
                type:
                    mongoose.Schema.Types.ObjectId,

                ref: 'User',

                required: true
            },

            cancelledAt: {
                type: Date,
                default: null
            },

            cancelledBy: {
                type:
                    mongoose.Schema.Types.ObjectId,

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


purchaseSchema.index(
    {
        supplier: 1,
        invoiceNumber: 1
    },
    {
        unique: true,

        partialFilterExpression: {
            invoiceNumber: {
                $type: 'string'
            }
        }
    }
);


module.exports =
    mongoose.model(
        'Purchase',
        purchaseSchema
    );