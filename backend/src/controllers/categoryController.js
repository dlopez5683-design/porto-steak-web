const mongoose = require('mongoose');

const Category =
    require('../models/Category');


/*
============================================================
CREAR CATEGORÍA
============================================================
*/

const createCategory =
    async (
        req,
        res
    ) => {

        try {

            const {
                name,
                description
            } = req.body;


            if (
                !name ||
                !name.trim()
            ) {

                return res
                    .status(400)
                    .json({
                        success:
                            false,

                        message:
                            'El nombre de la categoría es obligatorio'
                    });
            }


            const cleanName =
                name.trim();


            const cleanDescription =
                typeof description ===
                    'string'

                    ? description.trim()

                    : '';


            /*
            Evitar duplicados
            ignorando mayúsculas/minúsculas.
            */

            const existingCategory =
                await Category.findOne({

                    name: {

                        $regex:
                            new RegExp(
                                `^${escapeRegex(
                                    cleanName
                                )}$`,
                                'i'
                            )
                    }
                });


            if (
                existingCategory
            ) {

                return res
                    .status(409)
                    .json({
                        success:
                            false,

                        message:
                            'Ya existe una categoría con ese nombre'
                    });
            }


            const category =
                await Category.create({

                    name:
                        cleanName,

                    description:
                        cleanDescription
                });


            return res
                .status(201)
                .json({

                    success:
                        true,

                    message:
                        'Categoría creada correctamente',

                    category
                });

        } catch (
            error
        ) {

            console.error(
                'Error creando categoría:',
                error
            );


            /*
            Protección adicional por
            índice unique de MongoDB.
            */

            if (
                error?.code ===
                11000
            ) {

                return res
                    .status(409)
                    .json({

                        success:
                            false,

                        message:
                            'Ya existe una categoría con ese nombre'
                    });
            }


            return res
                .status(500)
                .json({

                    success:
                        false,

                    message:
                        'Error interno del servidor'
                });
        }
    };


/*
============================================================
LISTAR CATEGORÍAS ACTIVAS
============================================================

Esta ruta se utiliza, por ejemplo,
en el formulario de Productos.
*/

const getCategories =
    async (
        req,
        res
    ) => {

        try {

            const categories =
                await Category
                    .find({
                        active:
                            true
                    })
                    .sort({
                        name:
                            1
                    });


            return res
                .status(200)
                .json({

                    success:
                        true,

                    total:
                        categories.length,

                    categories
                });

        } catch (
            error
        ) {

            console.error(
                'Error consultando categorías:',
                error
            );


            return res
                .status(500)
                .json({

                    success:
                        false,

                    message:
                        'Error interno del servidor'
                });
        }
    };


/*
============================================================
LISTAR TODAS LAS CATEGORÍAS
============================================================

Incluye activas e inactivas.
Ruta administrativa.
*/

const getAllCategories =
    async (
        req,
        res
    ) => {

        try {

            const categories =
                await Category
                    .find()
                    .sort({
                        name:
                            1
                    });


            return res
                .status(200)
                .json({

                    success:
                        true,

                    total:
                        categories.length,

                    categories
                });

        } catch (
            error
        ) {

            console.error(
                'Error consultando categorías:',
                error
            );


            return res
                .status(500)
                .json({

                    success:
                        false,

                    message:
                        'Error interno del servidor'
                });
        }
    };


/*
============================================================
ACTUALIZAR CATEGORÍA
============================================================

También permite reactivar una categoría:

{
    "active": true
}
*/

const updateCategory =
    async (
        req,
        res
    ) => {

        try {

            const {
                id
            } = req.params;


            const {
                name,
                description,
                active
            } = req.body;


            if (
                !mongoose.Types
                    .ObjectId
                    .isValid(
                        id
                    )
            ) {

                return res
                    .status(400)
                    .json({

                        success:
                            false,

                        message:
                            'ID de categoría no válido'
                    });
            }


            const category =
                await Category
                    .findById(
                        id
                    );


            if (
                !category
            ) {

                return res
                    .status(404)
                    .json({

                        success:
                            false,

                        message:
                            'Categoría no encontrada'
                    });
            }


            /*
            Si cambia el nombre,
            verificar que no esté utilizado
            por otra categoría.
            */

            if (
                name !==
                undefined
            ) {

                const cleanName =
                    String(
                        name
                    )
                    .trim();


                if (
                    !cleanName
                ) {

                    return res
                        .status(400)
                        .json({

                            success:
                                false,

                            message:
                                'El nombre de la categoría es obligatorio'
                        });
                }


                const duplicateCategory =
                    await Category.findOne({

                        _id: {
                            $ne:
                                category._id
                        },

                        name: {

                            $regex:
                                new RegExp(
                                    `^${escapeRegex(
                                        cleanName
                                    )}$`,
                                    'i'
                                )
                        }
                    });


                if (
                    duplicateCategory
                ) {

                    return res
                        .status(409)
                        .json({

                            success:
                                false,

                            message:
                                'Ya existe una categoría con ese nombre'
                        });
                }


                category.name =
                    cleanName;
            }


            if (
                description !==
                undefined
            ) {

                category.description =
                    typeof description ===
                        'string'

                        ? description.trim()

                        : '';
            }


            if (
                active !==
                undefined
            ) {

                /*
                Solo aceptar booleanos.
                */

                if (
                    typeof active !==
                    'boolean'
                ) {

                    return res
                        .status(400)
                        .json({

                            success:
                                false,

                            message:
                                'El estado de la categoría no es válido'
                        });
                }


                category.active =
                    active;
            }


            await category.save();


            return res
                .status(200)
                .json({

                    success:
                        true,

                    message:
                        'Categoría actualizada correctamente',

                    category
                });

        } catch (
            error
        ) {

            console.error(
                'Error actualizando categoría:',
                error
            );


            if (
                error?.code ===
                11000
            ) {

                return res
                    .status(409)
                    .json({

                        success:
                            false,

                        message:
                            'Ya existe una categoría con ese nombre'
                    });
            }


            return res
                .status(500)
                .json({

                    success:
                        false,

                    message:
                        'Error interno del servidor'
                });
        }
    };


/*
============================================================
DESACTIVAR CATEGORÍA
============================================================

No elimina físicamente el documento.
*/

const deactivateCategory =
    async (
        req,
        res
    ) => {

        try {

            const {
                id
            } = req.params;


            if (
                !mongoose.Types
                    .ObjectId
                    .isValid(
                        id
                    )
            ) {

                return res
                    .status(400)
                    .json({

                        success:
                            false,

                        message:
                            'ID de categoría no válido'
                    });
            }


            const category =
                await Category
                    .findById(
                        id
                    );


            if (
                !category
            ) {

                return res
                    .status(404)
                    .json({

                        success:
                            false,

                        message:
                            'Categoría no encontrada'
                    });
            }


            if (
                !category.active
            ) {

                return res
                    .status(200)
                    .json({

                        success:
                            true,

                        message:
                            'La categoría ya se encuentra desactivada',

                        category
                    });
            }


            category.active =
                false;


            await category.save();


            return res
                .status(200)
                .json({

                    success:
                        true,

                    message:
                        'Categoría desactivada correctamente',

                    category
                });

        } catch (
            error
        ) {

            console.error(
                'Error desactivando categoría:',
                error
            );


            return res
                .status(500)
                .json({

                    success:
                        false,

                    message:
                        'Error interno del servidor'
                });
        }
    };


/*
============================================================
ESCAPAR REGEX
============================================================

Evita que nombres con caracteres como:
( ) [ ] + * . ?
alteren la expresión regular.
*/

const escapeRegex =
    value =>
        value.replace(
            /[.*+?^${}()|[\]\\]/g,
            '\\$&'
        );


module.exports = {

    createCategory,

    getCategories,

    getAllCategories,

    updateCategory,

    deactivateCategory
};