export interface AdminCategory {

    _id:
        string;


    name:
        string;


    description?:
        string;


    active:
        boolean;


    createdAt?:
        string;


    updatedAt?:
        string;
}


/*
============================================================
RESPUESTA DE LISTADO
============================================================
*/

export interface CategoryResponse {

    success:
        boolean;


    total?:
        number;


    categories:
        AdminCategory[];
}


/*
============================================================
RESPUESTA DE UNA CATEGORÍA
============================================================

Se utiliza al:

- crear
- editar
- desactivar
- reactivar
*/

export interface SingleCategoryResponse {

    success:
        boolean;


    message?:
        string;


    category:
        AdminCategory;
}


/*
============================================================
DATOS PARA CREAR / ACTUALIZAR
============================================================
*/

export interface CategoryPayload {

    name:
        string;


    description:
        string;


    active?:
        boolean;
}