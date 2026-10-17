import {
    Component,
    OnInit,
    computed,
    signal
} from '@angular/core';

import {
    CurrencyPipe
} from '@angular/common';

import {
    FormBuilder,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';

import {
    ProductService
} from '../../../core/services/product';

import {
    CategoryService
} from '../../../core/services/category';

import {
    AdminCategory,
    CategoryPayload
} from '../../../core/models/category.model';

import {
    Product,
    ProductPayload,
    ProductUnit
} from '../../../core/models/product.model';


@Component({
    selector:
        'app-products',

    imports: [
        CurrencyPipe,
        ReactiveFormsModule
    ],

    templateUrl:
        './products.html',

    styleUrl:
        './products.css'
})
export class Products
    implements OnInit {

    private readonly fb =
        new FormBuilder();


    readonly products =
        signal<Product[]>([]);


    readonly categories =
        signal<AdminCategory[]>([]);


    readonly loading =
        signal(true);


    readonly saving =
        signal(false);


    readonly errorMessage =
        signal('');


    readonly successMessage =
        signal('');


    readonly formVisible =
        signal(false);

    readonly categoryFormVisible =
        signal(false);


    readonly categorySaving =
        signal(false);


    readonly categoryError =
        signal('');


    readonly editingProduct =
        signal<Product | null>(
            null
        );


    readonly search =
        signal('');


    readonly filteredProducts =
        computed(
            () => {

                const term =
                    this.search()
                        .trim()
                        .toLowerCase();


                if (!term) {

                    return this.products();
                }


                return this.products()
                    .filter(
                        product =>

                            product.name
                                .toLowerCase()
                                .includes(term) ||

                            product.code
                                .toLowerCase()
                                .includes(term) ||

                            product.category
                                ?.name
                                .toLowerCase()
                                .includes(term)
                    );
            }
        );


    readonly productForm =
        this.fb.group({

            code: [
                '',
                [
                    Validators.required
                ]
            ],

            name: [
                '',
                [
                    Validators.required,
                    Validators.minLength(2)
                ]
            ],

            description: [
                ''
            ],

            category: [
                '',
                [
                    Validators.required
                ]
            ],

            unit: [
                'kg' as ProductUnit,
                [
                    Validators.required
                ]
            ],

            salePrice: [
                0,
                [
                    Validators.required,
                    Validators.min(0)
                ]
            ],

            minimumStock: [
                0,
                [
                    Validators.required,
                    Validators.min(0)
                ]
            ],

            imageUrl: [
                ''
            ],

            publicVisible: [
                true
            ]
        });
    
    readonly quickCategoryForm =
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
        private productService:
            ProductService,

        private categoryService:
            CategoryService
    ) {}


    ngOnInit():
        void {

        this.loadCategories();

        this.loadProducts();
    }


    loadProducts():
        void {

        this.loading.set(true);


        this.productService
            .getProducts()
            .subscribe({

                next: response => {

                    this.products.set(
                        response.products
                    );

                    this.loading.set(
                        false
                    );
                },

                error: error => {

                    console.error(
                        'Error cargando productos:',
                        error
                    );


                    this.errorMessage.set(
                        'No fue posible cargar los productos.'
                    );


                    this.loading.set(
                        false
                    );
                }
            });
    }


    private loadCategories():
        void {

        this.categoryService
            .getCategories()
            .subscribe({

                next: response => {

                    this.categories.set(

                        response.categories
                            .filter(
                                category =>
                                    category.active
                            )
                    );
                },

                error: error => {

                    console.error(
                        'Error cargando categorías:',
                        error
                    );
                }
            });
    }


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


    openCreate():
        void {

        this.editingProduct.set(
            null
        );


        this.productForm.reset({

            code: '',

            name: '',

            description: '',

            category: '',

            unit: 'kg',

            salePrice: 0,

            minimumStock: 0,

            imageUrl: '',

            publicVisible: true
        });


        this.clearMessages();


        this.formVisible.set(
            true
        );
    }


    openEdit(
        product:
            Product
    ): void {

        this.editingProduct.set(
            product
        );


        this.productForm.patchValue({

            code:
                product.code,

            name:
                product.name,

            description:
                product.description,

            category:
                product.category?._id ??
                '',

            unit:
                product.unit,

            salePrice:
                product.salePrice,

            minimumStock:
                product.minimumStock,

            imageUrl:
                product.imageUrl,

            publicVisible:
                product.publicVisible
        });


        this.clearMessages();


        this.formVisible.set(
            true
        );
    }


    closeForm():
        void {

        this.formVisible.set(
            false
        );


        this.editingProduct.set(
            null
        );
    }

    /*
============================================================
ABRIR CREACIÓN RÁPIDA DE CATEGORÍA
============================================================
*/

openQuickCategory():
    void {

    this.categoryError.set(
        ''
    );


    this.quickCategoryForm.reset({

        name:
            '',

        description:
            ''
    });


    this.categoryFormVisible.set(
        true
    );
}


/*
============================================================
CERRAR CREACIÓN RÁPIDA
============================================================
*/

closeQuickCategory():
    void {

    this.categoryFormVisible.set(
        false
    );


    this.categoryError.set(
        ''
    );
}


/*
============================================================
CREAR CATEGORÍA DESDE PRODUCTOS
============================================================
*/

saveQuickCategory():
    void {

    this.categoryError.set(
        ''
    );


    if (
        this.quickCategoryForm.invalid
    ) {

        this.quickCategoryForm
            .markAllAsTouched();

        return;
    }


    const value =
        this.quickCategoryForm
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

        this.categoryError.set(
            'El nombre de la categoría es obligatorio.'
        );

        return;
    }


    this.categorySaving.set(
        true
    );


    this.categoryService
        .createCategory(
            payload
        )
        .subscribe({

            next:
                response => {

                    this.categorySaving.set(
                        false
                    );


                    const created =
                        response.category;


                    /*
                    Agregar inmediatamente la nueva
                    categoría al selector.
                    */

                    this.categories.update(
                        current => {

                            const updated =
                                [
                                    ...current.filter(
                                        category =>
                                            category._id !==
                                            created._id
                                    ),

                                    created
                                ];


                            return updated
                                .filter(
                                    category =>
                                        category.active
                                )
                                .sort(
                                    (
                                        first,
                                        second
                                    ) =>
                                        first.name
                                            .localeCompare(
                                                second.name,
                                                'es'
                                            )
                                );
                        }
                    );


                    /*
                    Seleccionarla automáticamente
                    en el producto.
                    */

                    this.productForm
                        .controls
                        .category
                        .setValue(
                            created._id
                        );


                    this.successMessage.set(
                        `Categoría "${created.name}" creada correctamente.`
                    );


                    this.closeQuickCategory();
                },


            error:
                error => {

                    console.error(
                        'Error creando categoría:',
                        error
                    );


                    this.categorySaving.set(
                        false
                    );


                    this.categoryError.set(

                        error.error
                            ?.message ||

                        'No fue posible crear la categoría.'
                    );
                }
        });
}


    save():
        void {

        this.clearMessages();


        if (
            this.productForm.invalid
        ) {

            this.productForm
                .markAllAsTouched();

            return;
        }


        const value =
            this.productForm
                .getRawValue();


        const payload:
            ProductPayload = {

            code:
                value.code!,

            name:
                value.name!,

            description:
                value.description ?? '',

            category:
                value.category!,

            unit:
                value.unit as ProductUnit,

            salePrice:
                Number(
                    value.salePrice
                ),

            minimumStock:
                Number(
                    value.minimumStock
                ),

            imageUrl:
                value.imageUrl ?? '',

            publicVisible:
                value.publicVisible ?? true
        };


        this.saving.set(
            true
        );


        const current =
            this.editingProduct();


        const operation =
            current

                ? this.productService
                    .updateProduct(
                        current._id,
                        payload
                    )

                : this.productService
                    .createProduct(
                        payload
                    );


        operation.subscribe({

            next: () => {

                this.saving.set(
                    false
                );


                this.successMessage.set(

                    current

                        ? 'Producto actualizado correctamente.'

                        : 'Producto creado correctamente.'
                );


                this.closeForm();

                this.loadProducts();
            },


            error: error => {

                console.error(
                    'Error guardando producto:',
                    error
                );


                this.saving.set(
                    false
                );


                this.errorMessage.set(

                    error.error
                        ?.message ||

                    'No fue posible guardar el producto.'
                );
            }
        });
    }


    deactivate(
        product:
            Product
    ): void {

        const confirmed =
            window.confirm(

                `¿Deseas desactivar "${product.name}"?`
            );


        if (!confirmed) {

            return;
        }


        this.productService
            .deactivateProduct(
                product._id
            )
            .subscribe({

                next: () => {

                    this.successMessage.set(
                        'Producto desactivado correctamente.'
                    );


                    this.loadProducts();
                },

                error: error => {

                    console.error(
                        'Error desactivando producto:',
                        error
                    );


                    this.errorMessage.set(

                        error.error
                            ?.message ||

                        'No fue posible desactivar el producto.'
                    );
                }
            });
    }

    activate(
    product: Product
): void {

    const confirmed =
        window.confirm(
            `¿Deseas activar "${product.name}"?`
        );


    if (!confirmed) {
        return;
    }


    this.productService
        .activateProduct(
            product._id
        )
        .subscribe({

            next: () => {

                this.successMessage.set(
                    'Producto activado correctamente.'
                );

                this.loadProducts();
            },


            error: error => {

                console.error(
                    'Error activando producto:',
                    error
                );


                this.errorMessage.set(

                    error.error
                        ?.message ||

                    'No fue posible activar el producto.'
                );
            }
        });
}


/*
============================================================
IMAGEN DEL PRODUCTO
============================================================

Permite utilizar:

- URL normal de imagen
- enlace público de Google Drive
- placeholder si no existe imagen
*/

image(
    product:
        Product
): string {

    const imageUrl =
        product.imageUrl
            ?.trim();


    if (
        !imageUrl
    ) {

        return (
            '/images/products/product-placeholder.jpg'
        );
    }


    return (
        this.normalizeImageUrl(
            imageUrl
        )
    );
}


/*
============================================================
NORMALIZAR URL DE IMAGEN
============================================================

Convierte automáticamente enlaces como:

https://drive.google.com/file/d/ID/view?usp=drive_link

en una URL utilizable dentro de <img>.
*/

private normalizeImageUrl(
    imageUrl:
        string
): string {

    const cleanUrl =
        imageUrl.trim();


    if (
        !cleanUrl
    ) {

        return (
            '/images/products/product-placeholder.jpg'
        );
    }


    /*
    ----------------------------------------------------------
    GOOGLE DRIVE:
    /file/d/ID/view
    ----------------------------------------------------------
    */

    const driveFileMatch =
        cleanUrl.match(
            /drive\.google\.com\/file\/d\/([^/?#]+)/
        );


    if (
        driveFileMatch?.[1]
    ) {

        const fileId =
            driveFileMatch[1];


        return (
            `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`
        );
    }


    /*
    ----------------------------------------------------------
    GOOGLE DRIVE:
    open?id=ID
    uc?id=ID
    ----------------------------------------------------------
    */

    try {

        const url =
            new URL(
                cleanUrl
            );


        if (
            url.hostname ===
                'drive.google.com' ||

            url.hostname.endsWith(
                '.drive.google.com'
            )
        ) {

            const fileId =
                url.searchParams
                    .get(
                        'id'
                    );


            if (
                fileId
            ) {

                return (
                    `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`
                );
            }
        }

    } catch {

        return (
            '/images/products/product-placeholder.jpg'
        );
    }


    /*
    ----------------------------------------------------------
    URL NORMAL
    ----------------------------------------------------------
    */

    return cleanUrl;
}


    private clearMessages():
        void {

        this.errorMessage.set('');

        this.successMessage.set('');
    }
}