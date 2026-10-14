const mongoose =
    require('mongoose');


const supplierSchema =
    new mongoose.Schema(
        {

            name: {
                type: String,
                required: [
                    true,
                    'El nombre del proveedor es obligatorio'
                ],
                trim: true,
                maxlength: 150
            },

            businessName: {
                type: String,
                trim: true,
                maxlength: 200,
                default: ''
            },

            identificationType: {
                type: String,
                enum: [
                    'RUC',
                    'CEDULA',
                    'OTRO'
                ],
                default: 'RUC'
            },

            identification: {
                type: String,
                trim: true,
                default: null
            },

            contactName: {
                type: String,
                trim: true,
                maxlength: 150,
                default: ''
            },

            phone: {
                type: String,
                trim: true,
                maxlength: 30,
                default: ''
            },

            email: {
                type: String,
                lowercase: true,
                trim: true,
                default: ''
            },

            address: {
                type: String,
                trim: true,
                maxlength: 500,
                default: ''
            },

            notes: {
                type: String,
                trim: true,
                maxlength: 1000,
                default: ''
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


supplierSchema.index(
    {
        identification: 1
    },
    {
        unique: true,
        sparse: true
    }
);


module.exports =
    mongoose.model(
        'Supplier',
        supplierSchema
    );