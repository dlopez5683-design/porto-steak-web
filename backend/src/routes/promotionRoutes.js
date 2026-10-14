const express =
    require('express');


const {
    create,
    getPromotions,
    getPromotionById,
    update,
    deactivate,
    getPublicPromotions
} = require(
    '../controllers/promotionController'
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
    '/public',
    getPublicPromotions
);


router.get(
    '/',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    getPromotions
);


router.get(
    '/:id',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    getPromotionById
);


router.post(
    '/',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    create
);


router.put(
    '/:id',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    update
);


router.delete(
    '/:id',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    deactivate
);


module.exports =
    router;