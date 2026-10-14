const mongoose = require('mongoose');

const Product = require('../models/Product');
const Category = require('../models/Category');


const createProduct = async (req, res) => {
    try {
        const {
            code,
            name,
            description,
            category,
            unit,
            purchasePrice,
            salePrice,
            minimumStock,
            imageUrl,
            publicVisible
        } = req.body;

        if (!code || !name || !category || !unit || salePrice === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Código, nombre, categoría, unidad y precio de venta son obligatorios'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(category)) {
            return res.status(400).json({
                success: false,
                message: 'ID de categoría no válido'
            });
        }

        const categoryExists = await Category.findOne({
            _id: category,
            active: true
        });

        if (!categoryExists) {
            return res.status(400).json({
                success: false,
                message: 'La categoría indicada no existe o está desactivada'
            });
        }

        const existingProduct = await Product.findOne({
            code: code.toUpperCase()
        });

        if (existingProduct) {
            return res.status(409).json({
                success: false,
                message: 'Ya existe un producto con ese código'
            });
        }

        const product = await Product.create({
            code,
            name,
            description,
            category,
            unit,
            purchasePrice,
            salePrice,
            minimumStock,
            imageUrl,
            publicVisible
        });

        await product.populate('category', 'name');

        return res.status(201).json({
            success: true,
            message: 'Producto creado correctamente',
            product
        });

    } catch (error) {
        console.error('Error creando producto:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};


const getProducts = async (req, res) => {
    try {
        const products = await Product.find()
            .populate('category', 'name active')
            .sort({
                name: 1
            });

        return res.status(200).json({
            success: true,
            total: products.length,
            products
        });

    } catch (error) {
        console.error('Error consultando productos:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};


const getPublicProducts = async (req, res) => {
    try {
        const products = await Product.find({
            active: true,
            publicVisible: true
        })
            .populate({
                path: 'category',
                select: 'name active'
            })
            .sort({
                name: 1
            });

        const publicProducts = products.filter(
            product =>
                product.category &&
                product.category.active
        );

        return res.status(200).json({
            success: true,
            total: publicProducts.length,
            products: publicProducts
        });

    } catch (error) {
        console.error('Error consultando catálogo:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};


const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID de producto no válido'
            });
        }

        const product = await Product.findById(id)
            .populate('category', 'name active');

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        return res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        console.error('Error consultando producto:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};


const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID de producto no válido'
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        if (req.body.category) {

            if (!mongoose.Types.ObjectId.isValid(req.body.category)) {
                return res.status(400).json({
                    success: false,
                    message: 'ID de categoría no válido'
                });
            }

            const categoryExists = await Category.findOne({
                _id: req.body.category,
                active: true
            });

            if (!categoryExists) {
                return res.status(400).json({
                    success: false,
                    message: 'La categoría indicada no existe o está desactivada'
                });
            }
        }

        const allowedFields = [
            'code',
            'name',
            'description',
            'category',
            'unit',
            'purchasePrice',
            'salePrice',
            'minimumStock',
            'imageUrl',
            'publicVisible',
            'active'
        ];

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                product[field] = req.body[field];
            }
        });

        await product.save();

        await product.populate('category', 'name');

        return res.status(200).json({
            success: true,
            message: 'Producto actualizado correctamente',
            product
        });

    } catch (error) {
        console.error('Error actualizando producto:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};


const deactivateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID de producto no válido'
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }

        product.active = false;

        await product.save();

        return res.status(200).json({
            success: true,
            message: 'Producto desactivado correctamente',
            product
        });

    } catch (error) {
        console.error('Error desactivando producto:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

const activateProduct =
    async (req, res) => {

        try {

            const { id } =
                req.params;


            const product =
                await Product.findById(id);


            if (!product) {

                return res.status(404).json({
                    success: false,
                    message:
                        'Producto no encontrado'
                });
            }


            if (product.active) {

                return res.status(409).json({
                    success: false,
                    message:
                        'El producto ya está activo'
                });
            }


            product.active =
                true;


            await product.save();


            return res.status(200).json({

                success: true,

                message:
                    'Producto activado correctamente',

                product
            });


        } catch (error) {

            console.error(
                'Error activando producto:',
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    'Error interno del servidor'
            });
        }
    };



module.exports = {
    createProduct,
    getProducts,
    getPublicProducts,
    getProductById,
    updateProduct,
    deactivateProduct,
    activateProduct
};