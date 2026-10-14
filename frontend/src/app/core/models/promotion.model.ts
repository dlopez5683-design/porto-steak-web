import {
    Product
} from './product.model';


export type PromotionType =
    'PERCENTAGE' |
    'FIXED_PRICE' |
    'COMBO';


export type PromotionLifecycleStatus =
    'SCHEDULED' |
    'ACTIVE' |
    'EXPIRED' |
    'DISABLED';


export interface PromotionItem {

    product:
        Product | string;

    productCode?:
        string;

    productName?:
        string;

    unit?:
        string;

    quantity:
        number;

    baseUnitPrice?:
        number;

    subtotal?:
        number;
}


export interface Promotion {

    _id:
        string;

    code:
        string;

    title:
        string;

    description:
        string;

    type:
        PromotionType;

    product:
        Product | string | null;

    basePrice:
        number;

    discountPercentage:
        number | null;

    promotionalPrice:
        number;

    items:
        PromotionItem[];

    startDate:
        string;

    endDate:
        string;

    imageUrl:
        string;

    publicVisible:
        boolean;

    active:
        boolean;

    lifecycleStatus?:
        PromotionLifecycleStatus;

    available?:
        boolean;

    currentStock?:
        number;

    createdAt?:
        string;

    updatedAt?:
        string;
}


export interface PromotionPayloadItem {

    product:
        string;

    quantity:
        number;
}


export interface PromotionPayload {

    title:
        string;

    description:
        string;

    type:
        PromotionType;

    product?:
        string;

    discountPercentage?:
        number;

    promotionalPrice?:
        number;

    items?:
        PromotionPayloadItem[];

    startDate:
        string;

    endDate:
        string;

    imageUrl:
        string;

    publicVisible:
        boolean;

    active?:
        boolean;
}


export interface PromotionResponse {

    success:
        boolean;

    total:
        number;

    promotions:
        Promotion[];
}


export interface SinglePromotionResponse {

    success:
        boolean;

    message?:
        string;

    promotion:
        Promotion;
}