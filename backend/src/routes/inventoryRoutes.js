const express = require('express');

const {
    createMovement,
    getProductStock,
    getAllStock,
    getMovements
} = require('../controllers/inventoryController');

const {
    protect,
    authorizeRoles
} = require('../middleware/authMiddleware');


const router = express.Router();


router.get(
    '/stock',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN',
        'EMPLOYEE'
    ),
    getAllStock
);


router.get(
    '/stock/:productId',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN',
        'EMPLOYEE'
    ),
    getProductStock
);


router.get(
    '/movements',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN',
        'EMPLOYEE'
    ),
    getMovements
);


router.post(
    '/movements',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    createMovement
);


module.exports = router;