const express = require('express');

const {
    createProduct,
    getProducts,
    getPublicProducts,
    getProductById,
    updateProduct,
    deactivateProduct
} = require('../controllers/productController');

const {
    protect,
    authorizeRoles
} = require('../middleware/authMiddleware');

const router = express.Router();


router.get(
    '/public',
    getPublicProducts
);


router.get(
    '/',
    protect,
    authorizeRoles('OWNER', 'ADMIN'),
    getProducts
);


router.get(
    '/:id',
    protect,
    authorizeRoles('OWNER', 'ADMIN'),
    getProductById
);


router.post(
    '/',
    protect,
    authorizeRoles('OWNER', 'ADMIN'),
    createProduct
);


router.put(
    '/:id',
    protect,
    authorizeRoles('OWNER', 'ADMIN'),
    updateProduct
);


router.delete(
    '/:id',
    protect,
    authorizeRoles('OWNER', 'ADMIN'),
    deactivateProduct
);


module.exports = router;