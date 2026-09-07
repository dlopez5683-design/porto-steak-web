const mongoose = require('mongoose');
const InventoryMovement = require('../models/InventoryMovement');

const IN_TYPES = [
    'PURCHASE',
    'ADJUSTMENT_IN',
    'RETURN'
];

const OUT_TYPES = [
    'SALE',
    'WASTE',
    'ADJUSTMENT_OUT'
];

const roundQuantity = (value) => {
    return Math.round(
        (Number(value) + Number.EPSILON) * 1000
    ) / 1000;
};


const getMovementDirection = (type) => {

    if (IN_TYPES.includes(type)) {
        return 1;
    }

    if (OUT_TYPES.includes(type)) {
        return -1;
    }

    throw new Error('Tipo de movimiento no válido');
};


const getCurrentStock = async (productId) => {

    const id = new mongoose.Types.ObjectId(productId);

    const result = await InventoryMovement.aggregate([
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

    if (result.length === 0) {
        return 0;
    }

    return roundQuantity(result[0].stock);
};


module.exports = {
    IN_TYPES,
    OUT_TYPES,
    roundQuantity,
    getMovementDirection,
    getCurrentStock
};