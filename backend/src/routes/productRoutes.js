const express = require('express');

const {
    createProduct,
    getProducts,
    getPublicProducts,
    getProductById,
    updateProduct,
    deactivateProduct,
    activateProduct
} = require('../controllers/productController');


const {
    protect,
    authorizeRoles
} = require('../middleware/authMiddleware');


const router = express.Router();


/* =========================================================
   RUTAS PÚBLICAS
   ========================================================= */

router.get(
    '/public',
    getPublicProducts
);


/* =========================================================
   RUTAS ADMINISTRATIVAS
   OWNER / ADMIN
   ========================================================= */


/* Obtener todos los productos */

router.get(
    '/',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    getProducts
);


/* Obtener un producto por ID */

router.get(
    '/:id',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    getProductById
);


/* Crear producto */

router.post(
    '/',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    createProduct
);


/* Actualizar producto */

router.put(
    '/:id',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    updateProduct
);


/* Reactivar producto */

router.patch(
    '/:id/activate',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    activateProduct
);


/* Desactivar producto */

router.delete(
    '/:id',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    deactivateProduct
);


module.exports = router;