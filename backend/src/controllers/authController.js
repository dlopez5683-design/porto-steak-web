const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Correo electrónico y contraseña son obligatorios'
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase()
        }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas'
            });
        }

        if (!user.active) {
            return res.status(403).json({
                success: false,
                message: 'Usuario desactivado'
            });
        }

        const passwordIsValid = await user.comparePassword(password);

        if (!passwordIsValid) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas'
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: 'Inicio de sesión correcto',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Error en login:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        return res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        console.error('Error obteniendo perfil:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

module.exports = {
    login,
    getProfile
};