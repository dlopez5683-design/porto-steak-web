import {
    Component,
    OnInit,
    signal
} from '@angular/core';

import {
    CurrencyPipe
} from '@angular/common';

import {
    DashboardService
} from '../../../core/services/dashboard';


@Component({
    selector:
        'app-dashboard',

    imports: [
        CurrencyPipe
    ],

    templateUrl:
        './dashboard.html',

    styleUrl:
        './dashboard.css'
})
export class Dashboard
    implements OnInit {

    readonly loading =
        signal(true);

    readonly error =
        signal(false);

    readonly data =
        signal<any | null>(
            null
        );


    constructor(
        private dashboardService:
            DashboardService
    ) {}


    ngOnInit():
        void {

        this.dashboardService
            .getSummary()
            .subscribe({

                next: response => {

                    this.data.set(
                        response.dashboard
                    );

                    this.loading.set(
                        false
                    );
                },

                error: error => {

                    console.error(
                        'Error dashboard:',
                        error
                    );

                    this.error.set(
                        true
                    );

                    this.loading.set(
                        false
                    );
                }
            });
    }
}