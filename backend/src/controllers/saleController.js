const mongoose =
    require('mongoose');

const Sale =
    require('../models/Sale');


const {
    createSale,
    cancelSale
} = require(
    '../services/saleService'
);


const create =
    async (req, res) => {

        try {

            const sale =
                await createSale(
                    req.body,
                    req.user.id
                );


            return res.status(201).json({

                success: true,

                message:
                    'Venta registrada correctamente',

                sale
            });


        } catch (error) {

            console.error(
                'Error registrando venta:',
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
    const getSales =
    async (req, res) => {

        try {

            const {
                status,
                createdBy,
                startDate,
                endDate
            } = req.query;


            const filter = {};


            if (status) {

                if (
                    ![
                        'CONFIRMED',
                        'CANCELLED'
                    ].includes(status)
                ) {

                    return res.status(400).json({
                        success: false,
                        message:
                            'Estado de venta no válido'
                    });
                }

                filter.status =
                    status;
            }


            if (createdBy) {

                if (
                    !mongoose.Types.ObjectId
                        .isValid(createdBy)
                ) {

                    return res.status(400).json({
                        success: false,
                        message:
                            'ID de usuario no válido'
                    });
                }

                filter.createdBy =
                    createdBy;
            }
                        if (
                startDate ||
                endDate
            ) {

                filter.saleDate = {};


                if (startDate) {

                    const start =
                        new Date(startDate);


                    if (
                        Number.isNaN(
                            start.getTime()
                        )
                    ) {

                        return res.status(400).json({
                            success: false,
                            message:
                                'Fecha inicial no válida'
                        });
                    }

                    start.setHours(
                        0,
                        0,
                        0,
                        0
                    );

                    filter.saleDate.$gte =
                        start;
                }


                if (endDate) {

                    const end =
                        new Date(endDate);


                    if (
                        Number.isNaN(
                            end.getTime()
                        )
                    ) {

                        return res.status(400).json({
                            success: false,
                            message:
                                'Fecha final no válida'
                        });
                    }

                    end.setHours(
                        23,
                        59,
                        59,
                        999
                    );

                    filter.saleDate.$lte =
                        end;
                }
            }


            const sales =
                await Sale
                    .find(filter)

                    .populate(
                        'createdBy',
                        'name email role'
                    )

                    .populate(
                        'cancelledBy',
                        'name email role'
                    )

                    .sort({
                        saleDate: -1
                    });


            return res.status(200).json({

                success: true,

                total:
                    sales.length,

                sales
            });


        } catch (error) {

            console.error(
                'Error consultando ventas:',
                error
            );


            return res.status(500).json({
                success: false,
                message:
                    'Error interno del servidor'
            });
        }
    };
    const getSaleById =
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
                        'ID de venta no válido'
                });
            }


            const sale =
                await Sale
                    .findById(id)

                    .populate(
                        'createdBy',
                        'name email role'
                    )

                    .populate(
                        'cancelledBy',
                        'name email role'
                    );


            if (!sale) {

                return res.status(404).json({
                    success: false,
                    message:
                        'Venta no encontrada'
                });
            }


            return res.status(200).json({

                success: true,

                sale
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
                        'ID de venta no válido'
                });
            }


            const sale =
                await cancelSale(
                    id,
                    req.user.id,
                    reason
                );


            return res.status(200).json({

                success: true,

                message:
                    'Venta anulada correctamente',

                sale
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
    getSales,
    getSaleById,
    cancel
};
