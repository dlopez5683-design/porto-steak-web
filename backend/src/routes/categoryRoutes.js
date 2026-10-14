const express = require('express');

const {
    createCategory,
    getCategories,
    getAllCategories,
    updateCategory,
    deactivateCategory
} = require('../controllers/categoryController');

const {
    protect,
    authorizeRoles
} = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getCategories);

router.get(
    '/all',
    protect,
    authorizeRoles('OWNER', 'ADMIN'),
    getAllCategories
);

router.post(
    '/',
    protect,
    authorizeRoles('OWNER', 'ADMIN'),
    createCategory
);

router.put(
    '/:id',
    protect,
    authorizeRoles('OWNER', 'ADMIN'),
    updateCategory
);

router.delete(
    '/:id',
    protect,
    authorizeRoles('OWNER', 'ADMIN'),
    deactivateCategory
);

module.exports = router;