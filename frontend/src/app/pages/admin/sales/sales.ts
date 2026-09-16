import {
    Component,
    OnInit,
    computed,
    signal
} from '@angular/core';

import {
    CurrencyPipe,
    DatePipe
} from '@angular/common';

import {
    FormArray,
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
    SaleService
} from '../../../core/services/sale';

import {
    PromotionService
} from '../../../core/services/promotion';

import {
    Product
} from '../../../core/models/product.model';

import {
    Sale,
    SalePayload
} from '../../../core/models/sale.model';

import {
    Promotion
} from '../../../core/models/promotion.model';


interface SaleProduct {

    product:
        Product;

    stock:
        number;
}



@Component({
    selector: 'app-sales',

    imports: [
        CurrencyPipe,
        DatePipe,
        ReactiveFormsModule
    ],

    templateUrl: './sales.html',

    styleUrl: './sales.css'
})


export class Sales
    implements OnInit {

    private readonly fb =
        new FormBuilder();


    readonly sales =
        signal<Sale[]>([]);


    readonly products =
        signal<SaleProduct[]>([]);
    
    readonly promotions =
        signal<Promotion[]>([]);


    readonly loading =
        signal(true);


    readonly supportLoading =
        signal(true);


    readonly saving =
        signal(false);


    readonly formVisible =
        signal(false);


    readonly errorMessage =
        signal('');


    readonly successMessage =
        signal('');


    readonly search =
        signal('');


    readonly statusFilter =
        signal('');


    readonly subtotal =
        signal(0);


    readonly taxesValue =
        signal(0);


    readonly discountValue =
        signal(0);


    readonly total =
        computed(
            () =>
                Math.max(
                    0,

                    this.subtotal() +
                    this.taxesValue() -
                    this.discountValue()
                )
        );


    readonly filteredSales =
        computed(
            () => {

                const term =
                    this.search()
                        .trim()
                        .toLowerCase();


                if (!term) {

                    return this.sales();
                }


                return this.sales()
                    .filter(
                        sale => {

                            const number =
                                sale.saleNumber ||
                                '';

                            const customer =
                                sale.customerName ||
                                '';

                            const identification =
                                sale.customerIdentification ||
                                '';


                            return (

                                number
                                    .toLowerCase()
                                    .includes(term)

                                ||

                                customer
                                    .toLowerCase()
                                    .includes(term)

                                ||

                                identification
                                    .toLowerCase()
                                    .includes(term)
                            );
                        }
                    );
            }
        );


    readonly saleForm =
        this.fb.group({

            customerName: [
                ''
            ],

            customerIdentification: [
                ''
            ],

            customerPhone: [
                ''
            ],

            saleDate: [
                this.today(),
                Validators.required
            ],

            taxes: [
                0,
                [
                    Validators.required,
                    Validators.min(0)
                ]
            ],

            discount: [
                0,
                [
                    Validators.required,
                    Validators.min(0)
                ]
            ],

            paymentMethod: [
                'CASH',
                Validators.required
            ],

            notes: [
                ''
            ],

            items:
                this.fb.array([])
        });


    constructor(
        private productService:
            ProductService,

        private inventoryService:
            InventoryService,

        private saleService:
            SaleService,
        
        private promotionService:
        PromotionService
    ) {

        this.saleForm
            .controls
            .taxes
            .valueChanges
            .subscribe(
                value => {

                    this.taxesValue.set(
                        Number(
                            value || 0
                        )
                    );
                }
            );


        this.saleForm
            .controls
            .discount
            .valueChanges
            .subscribe(
                value => {

                    this.discountValue.set(
                        Number(
                            value || 0
                        )
                    );
                }
            );
    }


    ngOnInit():
        void {

        this.loadProductsWithStock();

        this.loadPromotions();

        this.loadSales();
    }


    get items():
        FormArray {

        return this.saleForm
            .controls
            .items as FormArray;
    }


    loadSales():
        void {

        this.loading.set(
            true
        );


        this.saleService
            .getSales(
                this.statusFilter() ||
                undefined
            )
            .subscribe({

                next: response => {

                    this.sales.set(
                        response.sales
                    );


                    this.loading.set(
                        false
                    );
                },


                error: error => {

                    console.error(
                        'Error cargando ventas:',
                        error
                    );


                    this.errorMessage.set(
                        'No fue posible cargar las ventas.'
                    );


                    this.loading.set(
                        false
                    );
                }
            });
    }

    private loadPromotions():
    void {

    this.promotionService
        .getPromotions()
        .subscribe({

            next: response => {

                const activePromotions =
                    response.promotions
                        .filter(
                            promotion =>

                                promotion.active &&

                                promotion.lifecycleStatus ===
                                'ACTIVE'
                        );


                this.promotions.set(
                    activePromotions
                );
            },


            error: error => {

                console.error(
                    'Error cargando promociones para ventas:',
                    error
                );


                /*
                La venta puede seguir funcionando
                aunque no sea posible consultar
                las promociones.
                */

                this.promotions.set([]);
            }
        });
}

private promotionProductId(
    promotion:
        Promotion
): string {

    if (
        typeof promotion.product ===
        'string'
    ) {

        return promotion.product;
    }


    if (
        promotion.product
    ) {

        return promotion.product._id;
    }


    return '';
}

private findPromotionForProduct(
    productId:
        string
): Promotion | null {

    const candidates =
        this.promotions()
            .filter(
                promotion => {

                    if (
                        promotion.type ===
                        'COMBO'
                    ) {

                        return false;
                    }


                    if (
                        !promotion.active
                    ) {

                        return false;
                    }


                    if (
                        promotion.lifecycleStatus !==
                        'ACTIVE'
                    ) {

                        return false;
                    }


                    if (
                        promotion.available ===
                        false
                    ) {

                        return false;
                    }


                    return (
                        this.promotionProductId(
                            promotion
                        ) ===
                        productId
                    );
                }
            );


    if (
        candidates.length === 0
    ) {

        return null;
    }


    /*
    Si accidentalmente existen varias
    promociones vigentes para el mismo
    producto, aplicamos el menor precio.
    */

    candidates.sort(
        (
            first,
            second
        ) =>

            Number(
                first.promotionalPrice
            ) -

            Number(
                second.promotionalPrice
            )
    );


    return candidates[0];
}
    loadProductsWithStock():
        void {

        this.supportLoading.set(
            true
        );


        this.productService
            .getProducts()
            .subscribe({

                next: response => {

                    const active =
                        response.products
                            .filter(
                                product =>
                                    product.active
                            );


                    if (
                        active.length === 0
                    ) {

                        this.products.set([]);

                        this.supportLoading.set(
                            false
                        );

                        return;
                    }


                    const requests =
                        active.map(
                            product =>
                                this.inventoryService
                                    .getStock(
                                        product._id
                                    )
                        );


                    forkJoin(
                        requests
                    )
                    .subscribe({

                        next: stocks => {

                            this.products.set(

                                active.map(
                                    (
                                        product,
                                        index
                                    ) => ({

                                        product,

                                        stock:
                                            Number(
                                                stocks[index]
                                                    ?.stock ?? 0
                                            )
                                    })
                                )
                            );


                            this.supportLoading.set(
                                false
                            );
                        },


                        error: error => {

                            console.error(
                                'Error consultando inventario:',
                                error
                            );


                            this.supportLoading.set(
                                false
                            );
                        }
                    });
                },


                error: error => {

                    console.error(
                        'Error cargando productos:',
                        error
                    );


                    this.supportLoading.set(
                        false
                    );
                }
            });
    }


    openCreate():
        void {

        this.clearMessages();


        this.saleForm.reset({

            customerName:
                '',

            customerIdentification:
                '',

            customerPhone:
                '',

            saleDate:
                this.today(),

            taxes:
                0,

            discount:
                0,

            paymentMethod:
                'CASH',

            notes:
                ''
        });


        this.items.clear();


        this.subtotal.set(0);

        this.taxesValue.set(0);

        this.discountValue.set(0);


        this.addItem();


        this.formVisible.set(
            true
        );
    }


    closeForm():
        void {

        this.formVisible.set(
            false
        );
    }


    addItem():
        void {

        const row =
    this.fb.group({

        product: [
            '',
            Validators.required
        ],

        quantity: [
            1,
            [
                Validators.required,
                Validators.min(0.001)
            ]
        ],

        unitPrice: [
            0,
            [
                Validators.required,
                Validators.min(0)
            ]
        ],

        normalUnitPrice: [
            0
        ],

        promotionId: [
            ''
        ],

        promotionTitle: [
            ''
        ]
    });


        row.controls
    .product
    .valueChanges
    .subscribe(
        productId => {

            if (
                !productId
            ) {

                row.controls
                    .unitPrice
                    .setValue(
                        0,
                        {
                            emitEvent:
                                false
                        }
                    );


                row.controls
                    .normalUnitPrice
                    .setValue(
                        0,
                        {
                            emitEvent:
                                false
                        }
                    );


                row.controls
                    .promotionId
                    .setValue(
                        '',
                        {
                            emitEvent:
                                false
                        }
                    );


                row.controls
                    .promotionTitle
                    .setValue(
                        '',
                        {
                            emitEvent:
                                false
                        }
                    );


                this.recalculate();

                return;
            }


            const selected =
                this.products()
                    .find(
                        item =>
                            item.product._id ===
                            productId
                    );


            if (
                !selected
            ) {

                return;
            }


            const normalPrice =
                Number(
                    selected.product
                        .salePrice
                );


            /*
            Guardamos siempre el precio
            normal del producto.
            */

            row.controls
                .normalUnitPrice
                .setValue(
                    normalPrice,
                    {
                        emitEvent:
                            false
                    }
                );


            /*
            Buscar promoción vigente.
            */

            const promotion =
                this.findPromotionForProduct(
                    productId
                );


            if (
                promotion
            ) {

                row.controls
                    .unitPrice
                    .setValue(
                        Number(
                            promotion
                                .promotionalPrice
                        ),
                        {
                            emitEvent:
                                false
                        }
                    );


                row.controls
                    .promotionId
                    .setValue(
                        promotion._id,
                        {
                            emitEvent:
                                false
                        }
                    );


                row.controls
                    .promotionTitle
                    .setValue(
                        promotion.title,
                        {
                            emitEvent:
                                false
                        }
                    );

            } else {

                row.controls
                    .unitPrice
                    .setValue(
                        normalPrice,
                        {
                            emitEvent:
                                false
                        }
                    );


                row.controls
                    .promotionId
                    .setValue(
                        '',
                        {
                            emitEvent:
                                false
                        }
                    );


                row.controls
                    .promotionTitle
                    .setValue(
                        '',
                        {
                            emitEvent:
                                false
                        }
                    );
            }


            this.recalculate();
        }
    );

    


        row.valueChanges
            .subscribe(
                () => {

                    this.recalculate();
                }
            );


        this.items.push(
            row
        );


        this.recalculate();
    }


    removeItem(
        index:
            number
    ): void {

        if (
            this.items.length <= 1
        ) {

            return;
        }


        this.items.removeAt(
            index
        );


        this.recalculate();
    }


    recalculate():
        void {

        let value =
            0;


        this.items.controls
            .forEach(
                control => {

                    const quantity =
                        Number(
                            control
                                .get('quantity')
                                ?.value ?? 0
                        );


                    const unitPrice =
                        Number(
                            control
                                .get('unitPrice')
                                ?.value ?? 0
                        );


                    value +=
                        quantity *
                        unitPrice;
                }
            );


        this.subtotal.set(

            Math.round(
                (
                    value +
                    Number.EPSILON
                ) *
                100
            ) /
            100
        );
    }


    itemSubtotal(
        index:
            number
    ): number {

        const control =
            this.items.at(
                index
            );


        const quantity =
            Number(
                control
                    .get('quantity')
                    ?.value ?? 0
            );


        const unitPrice =
            Number(
                control
                    .get('unitPrice')
                    ?.value ?? 0
            );


        return (
            Math.round(
                (
                    quantity *
                    unitPrice +
                    Number.EPSILON
                ) *
                100
            ) /
            100
        );
    }


    productStock(
        productId:
            string
    ): number {

        return (
            this.products()
                .find(
                    item =>
                        item.product._id ===
                        productId
                )
                ?.stock ?? 0
        );
    }

    hasPromotion(
    index:
        number
): boolean {

    const promotionId =
        String(
            this.items
                .at(index)
                .get('promotionId')
                ?.value ?? ''
        );


    return (
        promotionId.length > 0
    );
}


promotionTitle(
    index:
        number
): string {

    return (
        String(
            this.items
                .at(index)
                .get('promotionTitle')
                ?.value ?? ''
        )
    );
}


normalUnitPrice(
    index:
        number
): number {

    return (
        Number(
            this.items
                .at(index)
                .get('normalUnitPrice')
                ?.value ?? 0
        )
    );
}


    validateStock():
        boolean {

        for (
            const control
            of this.items.controls
        ) {

            const productId =
                String(
                    control
                        .get('product')
                        ?.value ?? ''
                );


            const quantity =
                Number(
                    control
                        .get('quantity')
                        ?.value ?? 0
                );


            const product =
                this.products()
                    .find(
                        item =>
                            item.product._id ===
                            productId
                    );


            if (!product) {

                this.errorMessage.set(
                    'Debes seleccionar un producto válido.'
                );

                return false;
            }


            if (
                quantity >
                product.stock
            ) {

                this.errorMessage.set(

                    `Stock insuficiente para ${product.product.name}. ` +
                    `Disponible: ${product.stock} ${product.product.unit}.`
                );

                return false;
            }
        }


        return true;
    }


    save():
        void {

        this.clearMessages();


        if (
            this.saleForm.invalid ||
            this.items.length === 0
        ) {

            this.saleForm
                .markAllAsTouched();

            return;
        }


        if (
            !this.validateStock()
        ) {

            return;
        }


        const value =
            this.saleForm
                .getRawValue();


        const payload:
            SalePayload = {

            customerName:
                value.customerName || '',

            customerIdentification:
                value.customerIdentification || '',

            customerPhone:
                value.customerPhone || '',

            saleDate:
                value.saleDate ||
                undefined,

            items:
    this.items.controls
        .map(
            control => ({

                product:
                    String(
                        control
                            .get('product')
                            ?.value ?? ''
                    ),

                quantity:
                    Number(
                        control
                            .get('quantity')
                            ?.value ?? 0
                    ),

                unitPrice:
                    Number(
                        control
                            .get('unitPrice')
                            ?.value ?? 0
                    ),

                promotionId:
                    String(
                        control
                            .get('promotionId')
                            ?.value ?? ''
                    ) ||
                    undefined,

                promotionTitle:
                    String(
                        control
                            .get('promotionTitle')
                            ?.value ?? ''
                    ) ||
                    undefined,

                originalUnitPrice:
                    Number(
                        control
                            .get('normalUnitPrice')
                            ?.value ?? 0
                    )
            })
        ),

            taxes:
                Number(
                    value.taxes ||
                    0
                ),

            discount:
                Number(
                    value.discount ||
                    0
                ),

            paymentMethod:
                value.paymentMethod ||
                'CASH',

            notes:
                value.notes ||
                ''
        };


        this.saving.set(
            true
        );


        this.saleService
            .createSale(
                payload
            )
            .subscribe({

                next: () => {

                    this.saving.set(
                        false
                    );


                    this.successMessage.set(
                        'Venta registrada correctamente.'
                    );


                    this.closeForm();


                    this.loadSales();

                    this.loadProductsWithStock();
                },


                error: error => {

                    console.error(
                        'Error registrando venta:',
                        error
                    );


                    this.saving.set(
                        false
                    );


                    this.errorMessage.set(

                        error.error
                            ?.message ||

                        'No fue posible registrar la venta.'
                    );
                }
            });
    }


    cancelSale(
        sale:
            Sale
    ): void {

        this.clearMessages();


        if (
            sale.status ===
            'CANCELLED'
        ) {

            return;
        }


        const reason =
            window.prompt(
                `Motivo de anulación de ${sale.saleNumber}:`
            );


        if (
            reason === null
        ) {

            return;
        }


        if (
            !reason.trim()
        ) {

            this.errorMessage.set(
                'Debes indicar el motivo de la anulación.'
            );

            return;
        }


        const confirmed =
            window.confirm(
                'La anulación devolverá al inventario los productos de esta venta. ¿Deseas continuar?'
            );


        if (!confirmed) {

            return;
        }


        this.saleService
            .cancelSale(
                sale._id,
                reason.trim()
            )
            .subscribe({

                next: () => {

                    this.successMessage.set(
                        'Venta anulada correctamente.'
                    );


                    this.loadSales();

                    this.loadProductsWithStock();
                },


                error: error => {

                    console.error(
                        'Error anulando venta:',
                        error
                    );


                    this.errorMessage.set(

                        error.error
                            ?.message ||

                        'No fue posible anular la venta.'
                    );
                }
            });
    }


    updateSearch(
        event:
            Event
    ): void {

        const target =
            event.target;


        if (
            !(target instanceof HTMLInputElement)
        ) {

            return;
        }


        this.search.set(
            target.value
        );
    }


    updateStatusFilter(
        event:
            Event
    ): void {

        const target =
            event.target;


        if (
            !(target instanceof HTMLSelectElement)
        ) {

            return;
        }


        this.statusFilter.set(
            target.value
        );


        this.loadSales();
    }


    private today():
        string {

        const now =
            new Date();


        const year =
            now.getFullYear();


        const month =
            String(
                now.getMonth() + 1
            )
                .padStart(
                    2,
                    '0'
                );


        const day =
            String(
                now.getDate()
            )
                .padStart(
                    2,
                    '0'
                );


        return (
            `${year}-${month}-${day}`
        );
    }


    private clearMessages():
        void {

        this.errorMessage.set('');

        this.successMessage.set('');
    }
}

