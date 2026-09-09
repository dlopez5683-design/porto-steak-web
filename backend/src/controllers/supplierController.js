const mongoose =
    require('mongoose');

const Supplier =
    require('../models/Supplier');


const createSupplier =
    async (req, res) => {

        try {

            const {
                name,
                businessName,
                identificationType,
                identification,
                contactName,
                phone,
                email,
                address,
                notes
            } = req.body;


            if (!name) {

                return res.status(400).json({
                    success: false,
                    message:
                        'El nombre del proveedor es obligatorio'
                });
            }


            if (identification) {

                const existingSupplier =
                    await Supplier.findOne({
                        identification:
                            identification.trim()
                    });


                if (existingSupplier) {

                    return res.status(409).json({
                        success: false,
                        message:
                            'Ya existe un proveedor con esa identificación'
                    });
                }
            }


            const supplier =
                await Supplier.create({

                    name,

                    businessName,

                    identificationType,

                    identification:
                        identification
                            ? identification.trim()
                            : null,

                    contactName,

                    phone,

                    email,

                    address,

                    notes
                });


            return res.status(201).json({

                success: true,

                message:
                    'Proveedor creado correctamente',

                supplier
            });


        } catch (error) {

            console.error(
                'Error creando proveedor:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Error interno del servidor'
            });
        }
    };


const getSuppliers =
    async (req, res) => {

        try {

            const suppliers =
                await Supplier.find()
                    .sort({
                        name: 1
                    });


            return res.status(200).json({

                success: true,

                total:
                    suppliers.length,

                suppliers
            });


        } catch (error) {

            return res.status(500).json({
                success: false,
                message:
                    'Error interno del servidor'
            });
        }
    };


const getSupplierById =
    async (req, res) => {

        try {

            const { id } =
                req.params;


            if (
                !mongoose.Types.ObjectId
                    .isValid(id)
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        'ID de proveedor no válido'
                });
            }


            const supplier =
                await Supplier.findById(id);


            if (!supplier) {

                return res.status(404).json({
                    success: false,
                    message:
                        'Proveedor no encontrado'
                });
            }


            return res.status(200).json({

                success: true,

                supplier
            });


        } catch (error) {

            return res.status(500).json({
                success: false,
                message:
                    'Error interno del servidor'
            });
        }
    };


const updateSupplier =
    async (req, res) => {

        try {

            const { id } =
                req.params;


            if (
                !mongoose.Types.ObjectId
                    .isValid(id)
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        'ID de proveedor no válido'
                });
            }


            const supplier =
                await Supplier.findById(id);


            if (!supplier) {

                return res.status(404).json({
                    success: false,
                    message:
                        'Proveedor no encontrado'
                });
            }


            const allowedFields = [

                'name',
                'businessName',
                'identificationType',
                'identification',
                'contactName',
                'phone',
                'email',
                'address',
                'notes',
                'active'
            ];


            allowedFields.forEach(
                field => {

                    if (
                        req.body[field] !==
                        undefined
                    ) {

                        supplier[field] =
                            req.body[field];
                    }
                }
            );


            await supplier.save();


            return res.status(200).json({

                success: true,

                message:
                    'Proveedor actualizado correctamente',

                supplier
            });


        } catch (error) {

            return res.status(500).json({
                success: false,
                message:
                    'Error interno del servidor'
            });
        }
    };


const deactivateSupplier =
    async (req, res) => {

        try {

            const { id } =
                req.params;


            if (
                !mongoose.Types.ObjectId
                    .isValid(id)
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        'ID de proveedor no válido'
                });
            }


            const supplier =
                await Supplier.findById(id);


            if (!supplier) {

                return res.status(404).json({
                    success: false,
                    message:
                        'Proveedor no encontrado'
                });
            }


            supplier.active = false;

            await supplier.save();


            return res.status(200).json({

                success: true,

                message:
                    'Proveedor desactivado correctamente',

                supplier
            });


        } catch (error) {

            return res.status(500).json({
                success: false,
                message:
                    'Error interno del servidor'
            });
        }
    };


module.exports = {

    createSupplier,
    getSuppliers,
    getSupplierById,
    updateSupplier,
    deactivateSupplier
};