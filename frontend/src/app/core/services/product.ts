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
    ProductPayload,
    ProductResponse,
    SingleProductResponse
} from '../models/product.model';


@Injectable({
    providedIn: 'root'
})
export class ProductService {

    private readonly apiUrl =
        `${environment.apiUrl}/products`;


    constructor(
        private http:
            HttpClient
    ) {}


    getPublicProducts():
        Observable<ProductResponse> {

        return this.http
            .get<ProductResponse>(
                `${this.apiUrl}/public`
            );
    }


    getProducts():
        Observable<ProductResponse> {

        return this.http
            .get<ProductResponse>(
                this.apiUrl
            );
    }


    createProduct(
        data:
            ProductPayload
    ): Observable<SingleProductResponse> {

        return this.http
            .post<SingleProductResponse>(
                this.apiUrl,
                data
            );
    }


    updateProduct(
        id:
            string,

        data:
            Partial<ProductPayload>
    ): Observable<SingleProductResponse> {

        return this.http
            .put<SingleProductResponse>(
                `${this.apiUrl}/${id}`,
                data
            );
    }


    deactivateProduct(
        id:
            string
    ): Observable<SingleProductResponse> {

        return this.http
            .delete<SingleProductResponse>(
                `${this.apiUrl}/${id}`
            );
    }

    activateProduct(
    id: string
): Observable<SingleProductResponse> {

    return this.http
        .patch<SingleProductResponse>(
            `${this.apiUrl}/${id}/activate`,
            {}
        );
}
}