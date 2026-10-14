const express =
    require('express');


const {
    getSummary
} = require(
    '../controllers/dashboardController'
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
    '/summary',
    protect,
    authorizeRoles(
        'OWNER',
        'ADMIN'
    ),
    getSummary
);


module.exports =
    router;