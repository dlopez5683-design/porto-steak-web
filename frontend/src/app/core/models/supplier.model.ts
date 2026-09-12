export interface Supplier {

    _id:
        string;

    name:
        string;

    businessName?:
        string;

    identification?:
        string;

    phone?:
        string;

    email?:
        string;

    address?:
        string;

    active:
        boolean;
}


export interface SupplierPayload {

    name:
        string;

    businessName:
        string;

    identification:
        string;

    phone:
        string;

    email:
        string;

    address:
        string;
}


export interface SupplierResponse {

    success:
        boolean;

    total?:
        number;

    suppliers:
        Supplier[];
}


export interface SingleSupplierResponse {

    success:
        boolean;

    message?:
        string;

    supplier:
        Supplier;
}