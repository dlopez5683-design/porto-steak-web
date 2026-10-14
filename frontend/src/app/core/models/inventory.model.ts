import {
    Product
} from './product.model';


export type ManualMovementType =
    'WASTE' |
    'ADJUSTMENT_IN' |
    'ADJUSTMENT_OUT' |
    'RETURN';


export interface StockResponse {

    success:
        boolean;

    stock:
        number;

    product?:
        Product;
}


export interface InventoryMovement {

    _id:
        string;

    product:
        Product;

    type:
        string;

    quantity:
        number;

    unit:
        string;

    stockBefore:
        number;

    stockAfter:
        number;

    notes:
        string;

    source:
        string;

    referenceId?:
        string | null;

    createdBy?: {
        _id?: string;
        name?: string;
        email?: string;
        role?: string;
    };

    createdAt:
        string;
}


export interface MovementResponse {

    success:
        boolean;

    total?:
        number;

    movements:
        InventoryMovement[];
}


export interface SingleMovementResponse {

    success:
        boolean;

    message?:
        string;

    movement:
        InventoryMovement;
}


export interface MovementPayload {

    product:
        string;

    type:
        ManualMovementType;

    quantity:
        number;

    notes:
        string;
}


export interface InventoryRow {

    product:
        Product;

    stock:
        number;

    minimumStock:
        number;

    status:
        'OK' |
        'LOW' |
        'OUT';
}