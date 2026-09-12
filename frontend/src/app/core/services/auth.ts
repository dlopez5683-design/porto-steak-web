import {
    Injectable,
    PLATFORM_ID,
    computed,
    inject,
    signal
} from '@angular/core';

import {
    isPlatformBrowser
} from '@angular/common';

import {
    HttpClient
} from '@angular/common/http';

import {
    Observable,
    tap
} from 'rxjs';

import {
    Router
} from '@angular/router';

import {
    environment
} from '../../../environments/environment';

import {
    AuthUser,
    LoginCredentials,
    LoginResponse
} from '../models/auth.model';


@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private readonly http =
        inject(HttpClient);

    private readonly router =
        inject(Router);

    private readonly platformId =
        inject(PLATFORM_ID);

    private readonly apiUrl =
        `${environment.apiUrl}/auth`;

    private readonly tokenKey =
        'porto_steak_token';

    private readonly userKey =
        'porto_steak_user';


    private readonly currentUserSignal =
        signal<AuthUser | null>(
            this.readStoredUser()
        );


    readonly currentUser =
        this.currentUserSignal
            .asReadonly();


    readonly authenticated =
        computed(
            () =>
                !!this.getToken()
        );


    readonly userRole =
        computed(
            () =>
                this.currentUserSignal()
                    ?.role ?? null
        );


    login(
        credentials:
            LoginCredentials
    ): Observable<LoginResponse> {

        return this.http
            .post<LoginResponse>(
                `${this.apiUrl}/login`,
                credentials
            )
            .pipe(
                tap(
                    response => {

                        this.saveSession(
                            response.token,
                            response.user
                        );
                    }
                )
            );
    }


    logout():
        void {

        if (
            isPlatformBrowser(
                this.platformId
            )
        ) {

            localStorage.removeItem(
                this.tokenKey
            );

            localStorage.removeItem(
                this.userKey
            );
        }


        this.currentUserSignal
            .set(null);


        this.router.navigate([
            '/login'
        ]);
    }


    getToken():
        string | null {

        if (
            !isPlatformBrowser(
                this.platformId
            )
        ) {

            return null;
        }


        return localStorage.getItem(
            this.tokenKey
        );
    }


    isAuthenticated():
        boolean {

        return !!this.getToken();
    }


    hasRole(
        roles: string[]
    ): boolean {

        const role =
            this.currentUserSignal()
                ?.role;


        return (
            !!role &&
            roles.includes(role)
        );
    }


    private saveSession(
        token: string,
        user: AuthUser
    ): void {

        if (
            isPlatformBrowser(
                this.platformId
            )
        ) {

            localStorage.setItem(
                this.tokenKey,
                token
            );

            localStorage.setItem(
                this.userKey,
                JSON.stringify(user)
            );
        }


        this.currentUserSignal
            .set(user);
    }


    private readStoredUser():
        AuthUser | null {

        if (
            !isPlatformBrowser(
                this.platformId
            )
        ) {

            return null;
        }


        const rawUser =
            localStorage.getItem(
                this.userKey
            );


        if (!rawUser) {
            return null;
        }


        try {

            return JSON.parse(
                rawUser
            ) as AuthUser;

        } catch {

            localStorage.removeItem(
                this.userKey
            );

            return null;
        }
    }
}