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


@Injectable({
    providedIn: 'root'
})
export class DashboardService {

    private readonly url =
        `${environment.apiUrl}/dashboard`;


    constructor(
        private http:
            HttpClient
    ) {}


    getSummary():
        Observable<any> {

        return this.http.get(
            `${this.url}/summary`
        );
    }
}