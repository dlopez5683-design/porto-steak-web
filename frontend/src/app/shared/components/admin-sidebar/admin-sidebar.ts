import {
    Component
} from '@angular/core';

import {
    RouterLink,
    RouterLinkActive
} from '@angular/router';

import {
    AuthService
} from '../../../core/services/auth';


@Component({
    selector:
        'app-admin-sidebar',

    imports: [
        RouterLink,
        RouterLinkActive
    ],

    templateUrl:
        './admin-sidebar.html',

    styleUrl:
        './admin-sidebar.css'
})
export class AdminSidebar {

    constructor(
        public authService:
            AuthService
    ) {}


    logout():
        void {

        this.authService
            .logout();
    }
}