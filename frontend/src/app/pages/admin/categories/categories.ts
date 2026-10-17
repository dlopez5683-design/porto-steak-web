import {
    Component,
    OnInit,
    computed,
    signal
} from '@angular/core';

import {
    FormBuilder,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';

import {
    CategoryService
} from '../../../core/services/category';

import {
    AdminCategory,
    CategoryPayload
} from '../../../core/models/category.model';


@Component({
    selector:
        'app-categories',

    imports: [
        ReactiveFormsModule
    ],

    templateUrl:
        './categories.html',

    styleUrl:
        './categories.css'
})
export class Categories
    implements OnInit {


    private readonly fb =
        new FormBuilder();


    /*
    ============================================================
    DATOS
    ============================================================
    */

    readonly categories =
        signal<AdminCategory[]>([]);


    /*
    ============================================================
    ESTADOS
    ============================================================
    */

    readonly loading =
        signal(true);


    readonly saving =
        signal(false);


    readonly formVisible =
        signal(false);


    readonly editingCategory =
        signal<AdminCategory | null>(
            null
        );


    readonly search =
        signal('');


    readonly successMessage =
        signal('');


    readonly errorMessage =
        signal('');


    /*
    ============================================================
    RESUMEN
    ============================================================
    */

    readonly activeCount =
        computed(
            () =>
                this.categories()
                    .filter(
                        category =>
                            category.active
                    )
                    .length
        );


    readonly inactiveCount =
        computed(
            () =>
                this.categories()
                    .filter(
                        category =>
                            !category.active
                    )
                    .length
        );


    /*
    ============================================================
    FILTRO
    ============================================================
    */

    readonly filteredCategories =
        computed(
            () => {

                const term =
                    this.search()
                        .trim()
                        .toLowerCase();


                if (
                    !term
                ) {

                    return this.categories();
                }


                return this.categories()
                    .filter(
                        category => {

                            const name =
                                category.name
                                    ?.toLowerCase() ??
                                '';


                            const description =
                                category.description
                                    ?.toLowerCase() ??
                                '';


                            return (
                                name.includes(
                                    term
                                ) ||

                                description.includes(
                                    term
                                )
                            );
                        }
                    );
            }
        );


    /*
    ============================================================
    FORMULARIO
    ============================================================
    */

    readonly categoryForm =
        this.fb.group({

            name: [
                '',
                [
                    Validators.required,
                    Validators.minLength(2),
                    Validators.maxLength(100)
                ]
            ],

            description: [
                '',
                [
                    Validators.maxLength(500)
                ]
            ]
        });


    constructor(
        private categoryService:
            CategoryService
    ) {}


    /*
    ============================================================
    INICIALIZACIÓN
    ============================================================
    */

    ngOnInit():
        void {

        this.loadCategories();
    }


    /*
    ============================================================
    CARGAR CATEGORÍAS
    ============================================================
    */

    loadCategories():
        void {

        this.loading.set(
            true
        );


        this.categoryService
            .getAllCategories()
            .subscribe({

                next:
                    response => {

                        this.categories.set(
                            response.categories
                        );


                        this.loading.set(
                            false
                        );
                    },


                error:
                    error => {

                        console.error(
                            'Error cargando categorías:',
                            error
                        );


                        this.errorMessage.set(
                            error.error
                                ?.message ||

                            'No fue posible cargar las categorías.'
                        );


                        this.loading.set(
                            false
                        );
                    }
            });
    }


    /*
    ============================================================
    BUSCAR
    ============================================================
    */

    updateSearch(
        event:
            Event
    ): void {

        const input =
            event.target as HTMLInputElement;


        this.search.set(
            input.value
        );
    }


    /*
    ============================================================
    CREAR
    ============================================================
    */

    openCreate():
        void {

        this.clearMessages();


        this.editingCategory.set(
            null
        );


        this.categoryForm.reset({

            name:
                '',

            description:
                ''
        });


        this.formVisible.set(
            true
        );
    }


    /*
    ============================================================
    EDITAR
    ============================================================
    */

    openEdit(
        category:
            AdminCategory
    ): void {

        this.clearMessages();


        this.editingCategory.set(
            category
        );


        this.categoryForm.reset({

            name:
                category.name,

            description:
                category.description ??
                ''
        });


        this.formVisible.set(
            true
        );
    }


    /*
    ============================================================
    CERRAR FORMULARIO
    ============================================================
    */

    closeForm():
        void {

        this.formVisible.set(
            false
        );


        this.editingCategory.set(
            null
        );
    }


    /*
    ============================================================
    GUARDAR
    ============================================================
    */

    save():
        void {

        this.clearMessages();


        if (
            this.categoryForm.invalid
        ) {

            this.categoryForm
                .markAllAsTouched();

            return;
        }


        const value =
            this.categoryForm
                .getRawValue();


        const payload:
            CategoryPayload = {

            name:
                (
                    value.name ??
                    ''
                )
                    .trim(),

            description:
                (
                    value.description ??
                    ''
                )
                    .trim()
        };


        if (
            !payload.name
        ) {

            this.errorMessage.set(
                'El nombre de la categoría es obligatorio.'
            );

            return;
        }


        this.saving.set(
            true
        );


        const current =
            this.editingCategory();


        const operation =
            current

                ? this.categoryService
                    .updateCategory(
                        current._id,
                        payload
                    )

                : this.categoryService
                    .createCategory(
                        payload
                    );


        operation.subscribe({

            next:
                () => {

                    this.saving.set(
                        false
                    );


                    this.successMessage.set(

                        current

                            ? 'Categoría actualizada correctamente.'

                            : 'Categoría creada correctamente.'
                    );


                    this.closeForm();


                    this.loadCategories();
                },


            error:
                error => {

                    console.error(
                        'Error guardando categoría:',
                        error
                    );


                    this.saving.set(
                        false
                    );


                    this.errorMessage.set(

                        error.error
                            ?.message ||

                        'No fue posible guardar la categoría.'
                    );
                }
        });
    }


    /*
    ============================================================
    DESACTIVAR
    ============================================================
    */

    deactivate(
        category:
            AdminCategory
    ): void {

        this.clearMessages();


        const confirmed =
            window.confirm(
                `¿Deseas desactivar la categoría "${category.name}"?`
            );


        if (
            !confirmed
        ) {

            return;
        }


        this.categoryService
            .deactivateCategory(
                category._id
            )
            .subscribe({

                next:
                    () => {

                        this.successMessage.set(
                            'Categoría desactivada correctamente.'
                        );


                        this.loadCategories();
                    },


                error:
                    error => {

                        console.error(
                            'Error desactivando categoría:',
                            error
                        );


                        this.errorMessage.set(

                            error.error
                                ?.message ||

                            'No fue posible desactivar la categoría.'
                        );
                    }
            });
    }


    /*
    ============================================================
    REACTIVAR
    ============================================================
    */

    activate(
        category:
            AdminCategory
    ): void {

        this.clearMessages();


        const confirmed =
            window.confirm(
                `¿Deseas reactivar la categoría "${category.name}"?`
            );


        if (
            !confirmed
        ) {

            return;
        }


        this.categoryService
            .activateCategory(
                category._id
            )
            .subscribe({

                next:
                    () => {

                        this.successMessage.set(
                            'Categoría reactivada correctamente.'
                        );


                        this.loadCategories();
                    },


                error:
                    error => {

                        console.error(
                            'Error reactivando categoría:',
                            error
                        );


                        this.errorMessage.set(

                            error.error
                                ?.message ||

                            'No fue posible reactivar la categoría.'
                        );
                    }
            });
    }


    /*
    ============================================================
    LIMPIAR MENSAJES
    ============================================================
    */

    private clearMessages():
        void {

        this.successMessage.set(
            ''
        );


        this.errorMessage.set(
            ''
        );
    }
}