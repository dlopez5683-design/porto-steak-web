const express =
    require('express');


const {
    create,
    getSales,
    getSaleById,
    cancel
} = require(
    '../controllers/saleController'
);


const {
    protect,
    authorizeRoles
} = require(
    '../middleware/authMiddleware'
);


const router =
    express.Router();


router.get(
    '/',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN',
        'EMPLOYEE'
    ),
    getSales
);


router.get(
    '/:id',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN',
        'EMPLOYEE'
    ),
    getSaleById
);


router.post(
    '/',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN',
        'EMPLOYEE'
    ),
    create
);


router.post(
    '/:id/cancel',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    cancel
);


module.exports =
    router;