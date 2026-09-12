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
    SingleSupplierResponse,
    SupplierPayload,
    SupplierResponse
} from '../models/supplier.model';


@Injectable({
    providedIn: 'root'
})
export class SupplierService {

    private readonly apiUrl =
        `${environment.apiUrl}/suppliers`;


    constructor(
        private http:
            HttpClient
    ) {}


    getSuppliers():
        Observable<SupplierResponse> {

        return this.http
            .get<SupplierResponse>(
                this.apiUrl
            );
    }


    createSupplier(
        data:
            SupplierPayload
    ): Observable<SingleSupplierResponse> {

        return this.http
            .post<SingleSupplierResponse>(
                this.apiUrl,
                data
            );
    }
}