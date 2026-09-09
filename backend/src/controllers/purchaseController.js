const mongoose =
    require('mongoose');

const Purchase =
    require('../models/Purchase');


const {
    createPurchase,
    cancelPurchase
} = require(
    '../services/purchaseService'
);


const create =
    async (req, res) => {

        try {

            const purchase =
                await createPurchase(
                    req.body,
                    req.user.id
                );


            return res.status(201).json({

                success: true,

                message:
                    'Compra registrada correctamente',

                purchase
            });


        } catch (error) {

            console.error(
                'Error registrando compra:',
                error
            );


            return res.status(
                error.statusCode || 500
            ).json({

                success: false,

                message:
                    error.message ||
                    'Error interno del servidor',

                details:
                    error.details || null
            });
        }
    };


const getPurchases =
    async (req, res) => {

        try {

            const {
                status,
                supplier
            } = req.query;


            const filter = {};


            if (status) {
                filter.status =
                    status;
            }


            if (supplier) {

                if (
                    !mongoose.Types.ObjectId
                        .isValid(
                            supplier
                        )
                ) {

                    return res.status(400).json({

                        success: false,

                        message:
                            'ID de proveedor no válido'
                    });
                }

                filter.supplier =
                    supplier;
            }


            const purchases =
                await Purchase
                    .find(filter)

                    .populate(
                        'supplier',
                        'name businessName identification'
                    )

                    .populate(
                        'createdBy',
                        'name email role'
                    )

                    .sort({
                        purchaseDate: -1
                    });


            return res.status(200).json({

                success: true,

                total:
                    purchases.length,

                purchases
            });


        } catch (error) {

            return res.status(500).json({

                success: false,

                message:
                    'Error interno del servidor'
            });
        }
    };


const getPurchaseById =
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
                        'ID de compra no válido'
                });
            }


            const purchase =
                await Purchase
                    .findById(id)

                    .populate(
                        'supplier'
                    )

                    .populate(
                        'createdBy',
                        'name email role'
                    )

                    .populate(
                        'cancelledBy',
                        'name email role'
                    );


            if (!purchase) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Compra no encontrada'
                });
            }


            return res.status(200).json({

                success: true,

                purchase
            });


        } catch (error) {

            return res.status(500).json({

                success: false,

                message:
                    'Error interno del servidor'
            });
        }
    };


const cancel =
    async (req, res) => {

        try {

            const { id } =
                req.params;


            const {
                reason
            } = req.body;


            if (
                !mongoose.Types.ObjectId
                    .isValid(id)
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        'ID de compra no válido'
                });
            }


            const purchase =
                await cancelPurchase(
                    id,
                    req.user.id,
                    reason
                );


            return res.status(200).json({

                success: true,

                message:
                    'Compra cancelada correctamente',

                purchase
            });


        } catch (error) {

            return res.status(
                error.statusCode || 500
            ).json({

                success: false,

                message:
                    error.message,

                details:
                    error.details || null
            });
        }
    };


module.exports = {

    create,
    getPurchases,
    getPurchaseById,
    cancel
};