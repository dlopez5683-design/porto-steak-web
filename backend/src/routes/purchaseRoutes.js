const express =
    require('express');


const {
    create,
    getPurchases,
    getPurchaseById,
    cancel
} = require(
    '../controllers/purchaseController'
);


const {
    protect,
    authorizeRoles
} = require(
    '../middleware/authMiddleware'
);


const router =
    express.Router();


router.use(
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    )
);


router.get(
    '/',
    getPurchases
);


router.get(
    '/:id',
    getPurchaseById
);


router.post(
    '/',
    create
);


router.post(
    '/:id/cancel',
    cancel
);


module.exports =
    router;