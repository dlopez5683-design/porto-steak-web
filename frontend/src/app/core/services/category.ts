import {
    Injectable
} from '@angular/core';


import {
    HttpClient
} from '@angular/common/http';


import {
    Observable
} from 'rxjs';


import {
    environment
} from '../../../environments/environment';


import {

    CategoryPayload,

    CategoryResponse,

    SingleCategoryResponse

} from '../models/category.model';


@Injectable({
    providedIn:
        'root'
})
export class CategoryService {


    private readonly apiUrl =
        `${environment.apiUrl}/categories`;


    constructor(
        private http:
            HttpClient
    ) {}


    /*
    ============================================================
    CATEGORÍAS ACTIVAS
    ============================================================

    GET /api/categories

    Se mantiene exactamente para no romper
    el formulario actual de Productos.
    */

    getCategories():
        Observable<CategoryResponse> {

        return this.http
            .get<CategoryResponse>(
                this.apiUrl
            );
    }


    /*
    ============================================================
    TODAS LAS CATEGORÍAS
    ============================================================

    GET /api/categories/all

    Incluye:
    - activas
    - inactivas

    Requiere OWNER / ADMIN.
    */

    getAllCategories():
        Observable<CategoryResponse> {

        return this.http
            .get<CategoryResponse>(
                `${this.apiUrl}/all`
            );
    }


    /*
    ============================================================
    CREAR CATEGORÍA
    ============================================================

    POST /api/categories
    */

    createCategory(
        data:
            CategoryPayload
    ):
        Observable<SingleCategoryResponse> {

        return this.http
            .post<SingleCategoryResponse>(

                this.apiUrl,

                data
            );
    }


    /*
    ============================================================
    ACTUALIZAR CATEGORÍA
    ============================================================

    PUT /api/categories/:id
    */

    updateCategory(

        id:
            string,

        data:
            Partial<CategoryPayload>

    ):
        Observable<SingleCategoryResponse> {

        return this.http
            .put<SingleCategoryResponse>(

                `${this.apiUrl}/${id}`,

                data
            );
    }


    /*
    ============================================================
    DESACTIVAR CATEGORÍA
    ============================================================

    DELETE /api/categories/:id

    Es una desactivación lógica:
    active = false
    */

    deactivateCategory(
        id:
            string
    ):
        Observable<SingleCategoryResponse> {

        return this.http
            .delete<SingleCategoryResponse>(

                `${this.apiUrl}/${id}`
            );
    }


    /*
    ============================================================
    REACTIVAR CATEGORÍA
    ============================================================

    No necesitamos crear otro endpoint.

    El backend ya acepta:

    PUT /api/categories/:id

    {
        active: true
    }
    */

    activateCategory(
        id:
            string
    ):
        Observable<SingleCategoryResponse> {

        return this.http
            .put<SingleCategoryResponse>(

                `${this.apiUrl}/${id}`,

                {
                    active:
                        true
                }
            );
    }
}