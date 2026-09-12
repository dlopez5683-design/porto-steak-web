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
    PromotionPayload,
    PromotionResponse,
    SinglePromotionResponse
} from '../models/promotion.model';


@Injectable({
    providedIn: 'root'
})
export class PromotionService {

    private readonly apiUrl =
        `${environment.apiUrl}/promotions`;


    constructor(
        private http:
            HttpClient
    ) {}


    /*
    ============================================================
    WEB PÚBLICA
    ============================================================
    */

    getPublicPromotions():
        Observable<PromotionResponse> {

        return this.http
            .get<PromotionResponse>(
                `${this.apiUrl}/public`
            );
    }


    /*
    ============================================================
    ADMINISTRACIÓN
    ============================================================
    */

    getPromotions():
        Observable<PromotionResponse> {

        return this.http
            .get<PromotionResponse>(
                this.apiUrl
            );
    }


    createPromotion(
        data:
            PromotionPayload
    ): Observable<SinglePromotionResponse> {

        return this.http
            .post<SinglePromotionResponse>(
                this.apiUrl,
                data
            );
    }


    updatePromotion(
        id:
            string,

        data:
            Partial<PromotionPayload>
    ): Observable<SinglePromotionResponse> {

        return this.http
            .put<SinglePromotionResponse>(
                `${this.apiUrl}/${id}`,
                data
            );
    }


    deactivatePromotion(
        id:
            string
    ): Observable<SinglePromotionResponse> {

        return this.http
            .delete<SinglePromotionResponse>(
                `${this.apiUrl}/${id}`
            );
    }


    activatePromotion(
        id:
            string
    ): Observable<SinglePromotionResponse> {

        return this.http
            .put<SinglePromotionResponse>(
                `${this.apiUrl}/${id}`,
                {
                    active: true
                }
            );
    }
}