import {
    Injectable
} from '@angular/core';

import {
    HttpClient,
    HttpParams
} from '@angular/common/http';

import {
    Observable
} from 'rxjs';

import {
    environment
} from '../../../environments/environment';

import {
    MovementPayload,
    MovementResponse,
    SingleMovementResponse,
    StockResponse
} from '../models/inventory.model';


@Injectable({
    providedIn: 'root'
})
export class InventoryService {

    private readonly apiUrl =
        `${environment.apiUrl}/inventory`;


    constructor(
        private http:
            HttpClient
    ) {}


    getStock(
        productId:
            string
    ): Observable<StockResponse> {

        return this.http
            .get<StockResponse>(
                `${this.apiUrl}/stock/${productId}`
            );
    }


    getMovements(
        productId?:
            string,

        type?:
            string
    ): Observable<MovementResponse> {

        let params =
            new HttpParams();


        if (productId) {

            params =
                params.set(
                    'product',
                    productId
                );
        }


        if (type) {

            params =
                params.set(
                    'type',
                    type
                );
        }


        return this.http
            .get<MovementResponse>(
                `${this.apiUrl}/movements`,
                {
                    params
                }
            );
    }


    createMovement(
        data:
            MovementPayload
    ): Observable<SingleMovementResponse> {

        return this.http
            .post<SingleMovementResponse>(
                `${this.apiUrl}/movements`,
                data
            );
    }
}