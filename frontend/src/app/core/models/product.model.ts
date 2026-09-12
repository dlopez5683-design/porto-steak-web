export interface Category {

    _id: string;

    name: string;

    description?: string;

    active?: boolean;
}


export type ProductUnit =
    'kg' |
    'lb' |
    'unidad' |
    'paquete';


export interface Product {

    _id: string;

    code: string;

    name: string;

    description: string;

    category:
        Category | null;

    unit:
        ProductUnit;

    salePrice:
        number;

    minimumStock:
        number;

    imageUrl:
        string;

    publicVisible:
        boolean;

    active:
        boolean;

    createdAt?:
        string;

    updatedAt?:
        string;
}


export interface ProductResponse {

    success:
        boolean;

    total:
        number;

    products:
        Product[];
}


export interface SingleProductResponse {

    success:
        boolean;

    message?:
        string;

    product:
        Product;
}


export interface ProductPayload {

    code:
        string;

    name:
        string;

    description:
        string;

    category:
        string;

    unit:
        ProductUnit;

    salePrice:
        number;

    minimumStock:
        number;

    imageUrl:
        string;

    publicVisible:
        boolean;
}