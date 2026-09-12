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
    SalePayload,
    SaleResponse,
    SingleSaleResponse
} from '../models/sale.model';


@Injectable({
    providedIn: 'root'
})
export class SaleService {

    private readonly apiUrl =
        `${environment.apiUrl}/sales`;


    constructor(
        private http:
            HttpClient
    ) {}


    getSales(
        status?:
            string,

        startDate?:
            string,

        endDate?:
            string
    ): Observable<SaleResponse> {

        let params =
            new HttpParams();


        if (status) {

            params =
                params.set(
                    'status',
                    status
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
            .get<SaleResponse>(
                this.apiUrl,
                {
                    params
                }
            );
    }


    createSale(
        data:
            SalePayload
    ): Observable<SingleSaleResponse> {

        return this.http
            .post<SingleSaleResponse>(
                this.apiUrl,
                data
            );
    }


    cancelSale(
        id:
            string,

        reason:
            string
    ): Observable<SingleSaleResponse> {

        return this.http
            .post<SingleSaleResponse>(
                `${this.apiUrl}/${id}/cancel`,
                {
                    reason
                }
            );
    }
}