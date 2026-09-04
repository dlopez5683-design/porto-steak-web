const mongoose = require('mongoose');
const Category = require('../models/Category');

const createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'El nombre de la categoría es obligatorio'
            });
        }

        const existingCategory = await Category.findOne({
            name: {
                $regex: new RegExp(`^${name.trim()}$`, 'i')
            }
        });

        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: 'Ya existe una categoría con ese nombre'
            });
        }

        const category = await Category.create({
            name: name.trim(),
            description: description || ''
        });

        return res.status(201).json({
            success: true,
            message: 'Categoría creada correctamente',
            category
        });

    } catch (error) {
        console.error('Error creando categoría:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};


const getCategories = async (req, res) => {
    try {
        const categories = await Category.find({
            active: true
        }).sort({
            name: 1
        });

        return res.status(200).json({
            success: true,
            total: categories.length,
            categories
        });

    } catch (error) {
        console.error('Error consultando categorías:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};


const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find()
            .sort({
                name: 1
            });

        return res.status(200).json({
            success: true,
            total: categories.length,
            categories
        });

    } catch (error) {
        console.error('Error consultando categorías:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};


const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, active } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID de categoría no válido'
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Categoría no encontrada'
            });
        }

        if (name) {
            category.name = name.trim();
        }

        if (description !== undefined) {
            category.description = description;
        }

        if (active !== undefined) {
            category.active = active;
        }

        await category.save();

        return res.status(200).json({
            success: true,
            message: 'Categoría actualizada correctamente',
            category
        });

    } catch (error) {
        console.error('Error actualizando categoría:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};


const deactivateCategory = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID de categoría no válido'
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Categoría no encontrada'
            });
        }

        category.active = false;

        await category.save();

        return res.status(200).json({
            success: true,
            message: 'Categoría desactivada correctamente',
            category
        });

    } catch (error) {
        console.error('Error desactivando categoría:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};


module.exports = {
    createCategory,
    getCategories,
    getAllCategories,
    updateCategory,
    deactivateCategory
};