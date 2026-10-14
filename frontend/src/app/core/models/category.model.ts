export interface AdminCategory {

    _id:
        string;

    name:
        string;

    description?:
        string;

    active:
        boolean;
}


export interface CategoryResponse {

    success:
        boolean;

    total?:
        number;

    categories:
        AdminCategory[];
}