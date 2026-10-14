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
    PurchasePayload,
    PurchaseResponse,
    SinglePurchaseResponse
} from '../models/purchase.model';



@Injectable({
    providedIn: 'root'
})
export class PurchaseService {

    private readonly apiUrl =
        `${environment.apiUrl}/purchases`;


    constructor(
        private http:
            HttpClient
    ) {}


    getPurchases(
        status?:
            string,

        supplier?:
            string,

        startDate?:
            string,

        endDate?:
            string
    ): Observable<PurchaseResponse> {

        let params =
            new HttpParams();


        if (status) {

            params =
                params.set(
                    'status',
                    status
                );
        }


        if (supplier) {

            params =
                params.set(
                    'supplier',
                    supplier
                );
        }


        if (startDate) {

            params =
                params.set(
                    'startDate',
                    startDate
                );
        }


        if (endDate) {

            params =
                params.set(
                    'endDate',
                    endDate
                );
        }


        return this.http
            .get<PurchaseResponse>(
                this.apiUrl,
                {
                    params
                }
            );
    }


    createPurchase(
        data:
            PurchasePayload
    ): Observable<SinglePurchaseResponse> {

        return this.http
            .post<SinglePurchaseResponse>(
                this.apiUrl,
                data
            );
    }


    cancelPurchase(
        id:
            string,

        reason:
            string
    ): Observable<SinglePurchaseResponse> {

        return this.http
            .post<SinglePurchaseResponse>(
                `${this.apiUrl}/${id}/cancel`,
                {
                    reason
                }
            );
    }
}