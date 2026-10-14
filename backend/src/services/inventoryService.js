const mongoose = require('mongoose');

const InventoryMovement =
    require('../models/InventoryMovement');

const Product =
    require('../models/Product');


const IN_TYPES = [
    'PURCHASE',
    'SALE_REVERSAL',
    'ADJUSTMENT_IN',
    'RETURN'
];


const OUT_TYPES = [
    'PURCHASE_REVERSAL',
    'SALE',
    'WASTE',
    'ADJUSTMENT_OUT'
];


const roundQuantity = (value) => {

    return Math.round(
        (Number(value) + Number.EPSILON) * 1000
    ) / 1000;
};


const createServiceError = (
    message,
    statusCode = 400,
    details = null
) => {

    const error = new Error(message);

    error.statusCode = statusCode;
    error.details = details;

    return error;
};


const getMovementDirection = (type) => {

    if (IN_TYPES.includes(type)) {
        return 1;
    }

    if (OUT_TYPES.includes(type)) {
        return -1;
    }

    throw createServiceError(
        'Tipo de movimiento no válido',
        400
    );
};


const getCurrentStock = async (
    productId,
    session = null
) => {

    const id =
        productId instanceof mongoose.Types.ObjectId
            ? productId
            : new mongoose.Types.ObjectId(productId);


    let aggregation =
        InventoryMovement.aggregate([
            {
                $match: {
                    product: id
                }
            },

            {
                $group: {
                    _id: null,

                    stock: {
                        $sum: {
                            $switch: {
                                branches: [

                                    {
                                        case: {
                                            $in: [
                                                '$type',
                                                IN_TYPES
                                            ]
                                        },

                                        then: '$quantity'
                                    },

                                    {
                                        case: {
                                            $in: [
                                                '$type',
                                                OUT_TYPES
                                            ]
                                        },

                                        then: {
                                            $multiply: [
                                                '$quantity',
                                                -1
                                            ]
                                        }
                                    }

                                ],

                                default: 0
                            }
                        }
                    }
                }
            }
        ]);


    if (session) {
        aggregation =
            aggregation.session(session);
    }


    const result =
        await aggregation;


    if (result.length === 0) {
        return 0;
    }


    return roundQuantity(
        result[0].stock
    );
};


const registerInventoryMovement = async ({
    productId,
    type,
    quantity,
    notes = '',
    createdBy,
    source = 'MANUAL',
    referenceId = null,
    session = null
}) => {

    let productQuery =
        Product.findById(productId);


    if (session) {
        productQuery =
            productQuery.session(session);
    }


    const product =
        await productQuery;


    if (!product) {

        throw createServiceError(
            'Producto no encontrado',
            404
        );
    }


    const numericQuantity =
        Number(quantity);


    if (
        !Number.isFinite(numericQuantity) ||
        numericQuantity <= 0
    ) {

        throw createServiceError(
            'La cantidad debe ser mayor que cero',
            400
        );
    }


    if (
        ['unidad', 'paquete'].includes(
            product.unit
        ) &&
        !Number.isInteger(numericQuantity)
    ) {

        throw createServiceError(
            `Los productos medidos en ${product.unit} deben utilizar cantidades enteras`,
            400
        );
    }


    const direction =
        getMovementDirection(type);


    const currentStock =
        await getCurrentStock(
            productId,
            session
        );


    const cleanQuantity =
        roundQuantity(numericQuantity);


    if (
        OUT_TYPES.includes(type) &&
        cleanQuantity > currentStock
    ) {

        throw createServiceError(
            'Stock insuficiente',
            409,
            {
                currentStock,
                requestedQuantity:
                    cleanQuantity,
                unit: product.unit
            }
        );
    }


    const newStock =
        roundQuantity(
            currentStock +
            (
                direction *
                cleanQuantity
            )
        );


    const movementData = {

        product: product._id,

        type,

        quantity: cleanQuantity,

        unit: product.unit,

        stockBefore: currentStock,

        stockAfter: newStock,

        notes,

        createdBy,

        source,

        referenceId
    };


    let movement;


    if (session) {

        const movements =
            await InventoryMovement.create(
                [movementData],
                {
                    session
                }
            );

        movement =
            movements[0];

    } else {

        movement =
            await InventoryMovement.create(
                movementData
            );
    }


    return movement;
};


module.exports = {

    IN_TYPES,
    OUT_TYPES,

    roundQuantity,

    getMovementDirection,

    getCurrentStock,

    registerInventoryMovement
};