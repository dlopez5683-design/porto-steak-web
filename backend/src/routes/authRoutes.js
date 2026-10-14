const express = require('express');

const {
    login,
    getProfile
} = require('../controllers/authController');

const {
    protect,
    authorizeRoles
} = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/login', login);

router.get('/profile', protect, getProfile);

router.get(
    '/owner-test',
    protect,
    authorizeRoles('OWNER'),
    (req, res) => {
        res.json({
            success: true,
            message: 'Acceso OWNER autorizado'
        });
    }
);

module.exports = router;