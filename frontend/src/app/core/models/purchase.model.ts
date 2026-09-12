import {
    Product
} from './product.model';

import {
    Supplier
} from './supplier.model';


export interface PurchaseItem {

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

    unitCost:
        number;

    subtotal:
        number;
}


export interface Purchase {

    _id:
        string;

    purchaseNumber:
        string;

    supplier:
        Supplier | null;

    invoiceNumber?:
        string;

    purchaseDate:
        string;

    items:
        PurchaseItem[];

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
        'CREDIT' |
        'OTHER';

    paymentStatus:
        'PAID' |
        'PENDING' |
        'PARTIAL';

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


export interface PurchasePayloadItem {

    product:
        string;

    quantity:
        number;

    unitCost:
        number;
}


export interface PurchasePayload {

    supplier:
        string;

    invoiceNumber?:
        string;

    purchaseDate?:
        string;

    items:
        PurchasePayloadItem[];

    taxes:
        number;

    discount:
        number;

    paymentMethod:
        string;

    paymentStatus:
        string;

    notes:
        string;
}


export interface PurchaseResponse {

    success:
        boolean;

    total?:
        number;

    purchases:
        Purchase[];
}


export interface SinglePurchaseResponse {

    success:
        boolean;

    message?:
        string;

    purchase:
        Purchase;
}