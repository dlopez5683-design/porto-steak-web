import {
    Product
} from './product.model';


export interface SaleItem {

    product:
        Product | string;

    productCode:
        string;

    productName:
        string;

    unit:
        string;

    quantity:
        number;

    unitPrice:
        number;

    subtotal:
        number;
}


export interface Sale {

    _id:
        string;

    saleNumber:
        string;

    saleDate:
        string;

    customerName?:
        string;

    customerIdentification?:
        string;

    customerPhone?:
        string;

    items:
        SaleItem[];

    subtotal:
        number;

    taxes:
        number;

    discount:
        number;

    total:
        number;

    paymentMethod:
        'CASH' |
        'TRANSFER' |
        'CARD' |
        'OTHER';

    notes:
        string;

    status:
        'CONFIRMED' |
        'CANCELLED';

    createdBy?: {
        _id?: string;
        name?: string;
        email?: string;
        role?: string;
    };

    cancelledAt?:
        string | null;

    cancellationReason?:
        string;

    createdAt?:
        string;
}


export interface SalePayloadItem {

    product:
        string;

    quantity:
        number;

    unitPrice:
        number;
    promotionId?:
        string;

    promotionTitle?:
        string;

    originalUnitPrice?:
        number;
}


export interface SalePayload {

    customerName:
        string;

    customerIdentification:
        string;

    customerPhone:
        string;

    saleDate?:
        string;

    items:
        SalePayloadItem[];

    taxes:
        number;

    discount:
        number;

    paymentMethod:
        string;

    notes:
        string;
}


export interface SaleResponse {

    success:
        boolean;

    total?:
        number;

    sales:
        Sale[];
}


export interface SingleSaleResponse {

    success:
        boolean;

    message?:
        string;

    sale:
        Sale;
}