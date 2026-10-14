import {
    Component,
    OnInit,
    computed,
    signal
} from '@angular/core';

import {
    DatePipe
} from '@angular/common';

import {
    FormBuilder,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';

import {
    forkJoin
} from 'rxjs';

import {
    ProductService
} from '../../../core/services/product';

import {
    InventoryService
} from '../../../core/services/inventory';

import {
    Product
} from '../../../core/models/product.model';

import {
    InventoryMovement,
    InventoryRow,
    ManualMovementType,
    MovementPayload
} from '../../../core/models/inventory.model';


@Component({
    selector: 'app-inventory',

    imports: [
        DatePipe,
        ReactiveFormsModule
    ],

    templateUrl: './inventory.html',

    styleUrl: './inventory.css'
})
export class Inventory
    implements OnInit {

    private readonly fb =
        new FormBuilder();


    readonly inventory =
        signal<InventoryRow[]>([]);


    readonly movements =
        signal<InventoryMovement[]>([]);


    readonly loading =
        signal(true);


    readonly movementsLoading =
        signal(true);


    readonly saving =
        signal(false);


    readonly movementFormVisible =
        signal(false);


    readonly search =
        signal('');


    readonly movementTypeFilter =
        signal('');


    readonly errorMessage =
        signal('');


    readonly successMessage =
        signal('');


    readonly activeProducts =
        computed(
            () =>
                this.inventory()
                    .filter(
                        row =>
                            row.product.active
                    )
        );


    readonly filteredInventory =
        computed(
            () => {

                const term =
                    this.search()
                        .trim()
                        .toLowerCase();


                if (!term) {

                    return this.inventory();
                }


                return this.inventory()
                    .filter(
                        row =>

                            row.product.name
                                .toLowerCase()
                                .includes(term) ||

                            row.product.code
                                .toLowerCase()
                                .includes(term)
                    );
            }
        );


    readonly lowStockCount =
        computed(
            () =>
                this.inventory()
                    .filter(
                        row =>
                            row.status === 'LOW'
                    )
                    .length
        );


    readonly outOfStockCount =
        computed(
            () =>
                this.inventory()
                    .filter(
                        row =>
                            row.status === 'OUT'
                    )
                    .length
        );


    readonly movementForm =
        this.fb.group({

            product: [
                '',
                Validators.required
            ],

            type: [
                'WASTE',
                Validators.required
            ],

            quantity: [
                0,
                [
                    Validators.required,
                    Validators.min(0.001)
                ]
            ],

            notes: [
                '',
                Validators.maxLength(500)
            ]
        });


    constructor(
        private productService:
            ProductService,

        private inventoryService:
            InventoryService
    ) {}


    ngOnInit():
        void {

        this.loadInventory();

        this.loadMovements();
    }


    loadInventory():
        void {

        this.loading.set(true);

        this.errorMessage.set('');


        this.productService
            .getProducts()
            .subscribe({

                next: response => {

                    const products =
                        response.products;


                    if (
                        products.length === 0
                    ) {

                        this.inventory.set([]);

                        this.loading.set(false);

                        return;
                    }


                    const stockRequests =
                        products.map(
                            product =>
                                this.inventoryService
                                    .getStock(
                                        product._id
                                    )
                        );


                    forkJoin(
                        stockRequests
                    )
                    .subscribe({

                        next: stocks => {

                            const rows:
                                InventoryRow[] =
                                products.map(
                                    (
                                        product,
                                        index
                                    ) => {

                                        const stock =
                                            Number(
                                                stocks[index]
                                                    ?.stock ?? 0
                                            );


                                        const minimum =
                                            Number(
                                                product.minimumStock ?? 0
                                            );


                                        let status:
                                            InventoryRow['status'] =
                                            'OK';


                                        if (
                                            stock <= 0
                                        ) {

                                            status =
                                                'OUT';

                                        } else if (
                                            stock <= minimum
                                        ) {

                                            status =
                                                'LOW';
                                        }


                                        return {

                                            product,

                                            stock,

                                            minimumStock:
                                                minimum,

                                            status
                                        };
                                    }
                                );


                            this.inventory.set(
                                rows
                            );


                            this.loading.set(
                                false
                            );
                        },


                        error: error => {

                            console.error(
                                'Error obteniendo stock:',
                                error
                            );


                            this.errorMessage.set(
                                'No fue posible consultar el inventario.'
                            );


                            this.loading.set(
                                false
                            );
                        }
                    });
                },


                error: error => {

                    console.error(
                        'Error obteniendo productos:',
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


    loadMovements():
        void {

        this.movementsLoading.set(
            true
        );


        const type =
            this.movementTypeFilter();


        this.inventoryService
            .getMovements(
                undefined,
                type || undefined
            )
            .subscribe({

                next: response => {

                    this.movements.set(
                        response.movements
                    );


                    this.movementsLoading.set(
                        false
                    );
                },


                error: error => {

                    console.error(
                        'Error obteniendo movimientos:',
                        error
                    );


                    this.movementsLoading.set(
                        false
                    );
                }
            });
    }


    updateSearch(
        event: Event
    ): void {

        const input =
            event.target as HTMLInputElement;


        this.search.set(
            input.value
        );
    }


    updateMovementFilter(
        event: Event
    ): void {

        const select =
            event.target as HTMLSelectElement;


        this.movementTypeFilter.set(
            select.value
        );


        this.loadMovements();
    }


    openMovementForm(
        product?: Product
    ): void {

        this.successMessage.set('');

        this.errorMessage.set('');


        this.movementForm.reset({

            product:
                product?._id ?? '',

            type:
                'WASTE',

            quantity:
                0,

            notes:
                ''
        });


        this.movementFormVisible.set(
            true
        );
    }


    closeMovementForm():
        void {

        this.movementFormVisible.set(
            false
        );
    }


    saveMovement():
        void {

        this.successMessage.set('');

        this.errorMessage.set('');


        if (
            this.movementForm.invalid
        ) {

            this.movementForm
                .markAllAsTouched();

            return;
        }


        const value =
            this.movementForm
                .getRawValue();


        const payload:
            MovementPayload = {

            product:
                value.product ?? '',

            type:
                value.type as ManualMovementType,

            quantity:
                Number(
                    value.quantity
                ),

            notes:
                value.notes ?? ''
        };


        this.saving.set(
            true
        );


        this.inventoryService
            .createMovement(
                payload
            )
            .subscribe({

                next: () => {

                    this.saving.set(
                        false
                    );


                    this.successMessage.set(
                        'Movimiento registrado correctamente.'
                    );


                    this.closeMovementForm();

                    this.loadInventory();

                    this.loadMovements();
                },


                error: error => {

                    console.error(
                        'Error registrando movimiento:',
                        error
                    );


                    this.saving.set(
                        false
                    );


                    this.errorMessage.set(

                        error.error
                            ?.message ||

                        'No fue posible registrar el movimiento.'
                    );
                }
            });
    }


    statusLabel(
        status:
            InventoryRow['status']
    ): string {

        switch (
            status
        ) {

            case 'OUT':

                return 'AGOTADO';


            case 'LOW':

                return 'STOCK BAJO';


            default:

                return 'CORRECTO';
        }
    }


    movementLabel(
        type: string
    ): string {

        const labels:
            Record<string, string> = {

            PURCHASE:
                'Compra',

            PURCHASE_REVERSAL:
                'Reversión compra',

            SALE:
                'Venta',

            SALE_REVERSAL:
                'Reversión venta',

            WASTE:
                'Merma',

            ADJUSTMENT_IN:
                'Ajuste entrada',

            ADJUSTMENT_OUT:
                'Ajuste salida',

            RETURN:
                'Devolución'
        };


        return (
            labels[type] ||
            type
        );
    }


    isIncoming(
        type: string
    ): boolean {

        return [
            'PURCHASE',
            'SALE_REVERSAL',
            'ADJUSTMENT_IN',
            'RETURN'
        ].includes(
            type
        );
    }
}