const mongoose = require('mongoose');

const InventoryMovement = require('../models/InventoryMovement');
const Product = require('../models/Product');

const {
    OUT_TYPES,
    roundQuantity,
    getMovementDirection,
    getCurrentStock
} = require('../services/inventoryService');

const createMovement = async (req, res) => {

    try {

        const {
            product,
            type,
            quantity,
            notes
        } = req.body;


        if (!product || !type || quantity === undefined) {

            return res.status(400).json({
                success: false,
                message:
                    'Producto, tipo de movimiento y cantidad son obligatorios'
            });
        }


        if (!mongoose.Types.ObjectId.isValid(product)) {

            return res.status(400).json({
                success: false,
                message: 'ID de producto no válido'
            });
        }


        const productExists = await Product.findById(product);


        if (!productExists) {

            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }


        if (!productExists.active) {

            return res.status(400).json({
                success: false,
                message:
                    'No se pueden registrar movimientos para un producto desactivado'
            });
        }


        const numericQuantity = Number(quantity);


        if (
            !Number.isFinite(numericQuantity) ||
            numericQuantity <= 0
        ) {

            return res.status(400).json({
                success: false,
                message:
                    'La cantidad debe ser un número mayor que cero'
            });
        }

                if (
            ['unidad', 'paquete'].includes(productExists.unit) &&
            !Number.isInteger(numericQuantity)
        ) {

            return res.status(400).json({
                success: false,
                message:
                    `Los productos medidos en ${productExists.unit} deben utilizar cantidades enteras`
            });
        }
                let direction;

        try {

            direction = getMovementDirection(type);

        } catch (error) {

            return res.status(400).json({
                success: false,
                message: 'Tipo de movimiento no válido'
            });
        }
                const currentStock = await getCurrentStock(product);

                        if (
            OUT_TYPES.includes(type) &&
            numericQuantity > currentStock
        ) {

            return res.status(409).json({
                success: false,
                message: 'Stock insuficiente',
                currentStock,
                requestedQuantity: numericQuantity,
                unit: productExists.unit
            });
        }
                const cleanQuantity =
            roundQuantity(numericQuantity);

        const newStock =
            roundQuantity(
                currentStock +
                (direction * cleanQuantity)
            );

                    const movement =
            await InventoryMovement.create({

                product,

                type,

                quantity: cleanQuantity,

                unit: productExists.unit,

                stockBefore: currentStock,

                stockAfter: newStock,

                notes: notes || '',

                createdBy: req.user.id
            });
                    await movement.populate([
            {
                path: 'product',
                select: 'code name unit'
            },
            {
                path: 'createdBy',
                select: 'name email role'
            }
        ]);
                return res.status(201).json({

            success: true,

            message:
                'Movimiento de inventario registrado correctamente',

            movement
        });


    } catch (error) {

        console.error(
            'Error registrando movimiento:',
            error
        );

        return res.status(500).json({

            success: false,

            message:
                'Error interno del servidor'
        });
    }
};
const getProductStock = async (req, res) => {

    try {

        const { productId } = req.params;


        if (
            !mongoose.Types.ObjectId.isValid(productId)
        ) {

            return res.status(400).json({
                success: false,
                message: 'ID de producto no válido'
            });
        }


        const product =
            await Product.findById(productId);


        if (!product) {

            return res.status(404).json({
                success: false,
                message: 'Producto no encontrado'
            });
        }


        const stock =
            await getCurrentStock(productId);


        return res.status(200).json({

            success: true,

            product: {
                id: product._id,
                code: product.code,
                name: product.name,
                unit: product.unit,
                minimumStock: product.minimumStock,
                active: product.active
            },

            stock,

            lowStock:
                stock <= product.minimumStock
        });


    } catch (error) {

        console.error(
            'Error consultando stock:',
            error
        );

        return res.status(500).json({
            success: false,
            message:
                'Error interno del servidor'
        });
    }
};
const getAllStock = async (req, res) => {

    try {

        const products =
            await Product.find({
                active: true
            })
            .select(
                'code name unit minimumStock'
            )
            .sort({
                name: 1
            });


        const inventory = [];


        for (const product of products) {

            const stock =
                await getCurrentStock(product._id);


            inventory.push({

                productId: product._id,

                code: product.code,

                name: product.name,

                unit: product.unit,

                stock,

                minimumStock:
                    product.minimumStock,

                lowStock:
                    stock <=
                    product.minimumStock
            });
        }


        return res.status(200).json({

            success: true,

            total: inventory.length,

            inventory
        });


    } catch (error) {

        console.error(
            'Error consultando inventario:',
            error
        );

        return res.status(500).json({

            success: false,

            message:
                'Error interno del servidor'
        });
    }
};
const getMovements = async (req, res) => {

    try {

        const {
            product,
            type
        } = req.query;


        const filter = {};


        if (product) {

            if (
                !mongoose.Types.ObjectId.isValid(product)
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        'ID de producto no válido'
                });
            }

            filter.product = product;
        }


        if (type) {

            filter.type = type;
        }


        const movements =
            await InventoryMovement.find(filter)

            .populate(
                'product',
                'code name unit'
            )

            .populate(
                'createdBy',
                'name email role'
            )

            .sort({
                createdAt: -1
            });


        return res.status(200).json({

            success: true,

            total: movements.length,

            movements
        });


    } catch (error) {

        console.error(
            'Error consultando movimientos:',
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
    createMovement,
    getProductStock,
    getAllStock,
    getMovements
};