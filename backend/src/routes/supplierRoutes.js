const express =
    require('express');


const {
    createSupplier,
    getSuppliers,
    getSupplierById,
    updateSupplier,
    deactivateSupplier
} = require(
    '../controllers/supplierController'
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
    getSuppliers
);


router.get(
    '/:id',
    getSupplierById
);


router.post(
    '/',
    createSupplier
);


router.put(
    '/:id',
    updateSupplier
);


router.delete(
    '/:id',
    deactivateSupplier
);


module.exports =
    router;