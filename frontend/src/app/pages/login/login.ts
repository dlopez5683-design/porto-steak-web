import {
    Component,
    signal
} from '@angular/core';

import {
    ReactiveFormsModule,
    FormBuilder,
    Validators
} from '@angular/forms';

import {
    Router,
    RouterLink
} from '@angular/router';

import {
    AuthService
} from '../../core/services/auth';


@Component({
    selector: 'app-login',

    imports: [
        ReactiveFormsModule,
        RouterLink
    ],

    templateUrl:
        './login.html',

    styleUrl:
        './login.css'
})
export class Login {

    private readonly fb =
        new FormBuilder();


    readonly loading =
        signal(false);

    readonly errorMessage =
        signal('');


    readonly loginForm =
        this.fb.group({

            email: [
                '',
                [
                    Validators.required,
                    Validators.email
                ]
            ],

            password: [
                '',
                [
                    Validators.required,
                    Validators.minLength(6)
                ]
            ]
        });


    constructor(
        private authService:
            AuthService,

        private router:
            Router
    ) {}


    submit():
        void {

        this.errorMessage
            .set('');


        if (
            this.loginForm.invalid
        ) {

            this.loginForm
                .markAllAsTouched();

            return;
        }


        this.loading.set(true);


        const credentials = {

            email:
                this.loginForm
                    .value.email ?? '',

            password:
                this.loginForm
                    .value.password ?? ''
        };


        this.authService
            .login(credentials)
            .subscribe({

                next: response => {

                    this.loading
                        .set(false);


                    const role =
                        response.user.role;


                    if (
                        role === 'OWNER' ||
                        role === 'ADMIN'
                    ) {

                        this.router.navigate([
                            '/admin/dashboard'
                        ]);

                        return;
                    }


                    this.router.navigate([
                        '/'
                    ]);
                },


                error: error => {

                    console.error(
                        'Error de login:',
                        error
                    );


                    this.loading
                        .set(false);


                    this.errorMessage
                        .set(
                            error.error
                                ?.message ||
                            'Correo o contraseña incorrectos.'
                        );
                }
            });
    }
}