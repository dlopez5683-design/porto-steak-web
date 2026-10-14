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
  product: Product;
  stock: number;
}


interface AppliedCombo {
  key: string;
  promotionId: string;
  title: string;
  quantity: number;
  normalTotal: number;
  promotionalTotal: number;
  savings: number;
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
export class Sales implements OnInit {

  private readonly fb =
    new FormBuilder();


  /*
  ============================================================
  DATOS
  ============================================================
  */

  readonly sales =
    signal<Sale[]>([]);

  readonly products =
    signal<SaleProduct[]>([]);

  readonly promotions =
    signal<Promotion[]>([]);

  readonly appliedCombos =
    signal<AppliedCombo[]>([]);


  /*
  ============================================================
  COMBOS
  ============================================================
  */

  readonly selectedComboId =
    signal('');

  readonly comboQuantity =
    signal(1);


  readonly comboPromotions =
    computed(
      () =>
        this.promotions()
          .filter(
            promotion =>

              promotion.type === 'COMBO' &&

              promotion.active &&

              promotion.lifecycleStatus ===
              'ACTIVE' &&

              promotion.available !== false
          )
    );


  /*
  ============================================================
  ESTADOS
  ============================================================
  */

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


  /*
  ============================================================
  TOTALES
  ============================================================
  */

  readonly subtotal =
    signal(0);

  readonly taxesValue =
    signal(0);

  readonly discountValue =
    signal(0);


  readonly comboDiscount =
    computed(
      () =>
        this.roundMoney(
          this.appliedCombos()
            .reduce(
              (
                total,
                combo
              ) =>
                total +
                combo.savings,

              0
            )
        )
    );


  readonly totalDiscount =
    computed(
      () =>
        this.roundMoney(
          this.discountValue() +
          this.comboDiscount()
        )
    );


  readonly total =
    computed(
      () =>
        Math.max(
          0,

          this.roundMoney(
            this.subtotal() +
            this.taxesValue() -
            this.totalDiscount()
          )
        )
    );


  /*
  ============================================================
  FILTRO
  ============================================================
  */

  readonly filteredSales =
    computed(
      () => {

        const term =
          this.search()
            .trim()
            .toLowerCase();


        if (
          !term
        ) {

          return this.sales();
        }


        return this.sales()
          .filter(
            sale => {

              const number =
                sale.saleNumber || '';

              const customer =
                sale.customerName || '';

              const identification =
                sale.customerIdentification || '';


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


  /*
  ============================================================
  FORMULARIO
  ============================================================
  */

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


  /*
  ============================================================
  CONSTRUCTOR
  ============================================================
  */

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


  /*
  ============================================================
  INICIO
  ============================================================
  */

  ngOnInit():
    void {

    this.loadProductsWithStock();

    this.loadPromotions();

    this.loadSales();
  }


  /*
  ============================================================
  FORM ARRAY
  ============================================================
  */

  get items():
    FormArray {

    return (
      this.saleForm
        .controls
        .items
    );
  }


  /*
  ============================================================
  CARGAR VENTAS
  ============================================================
  */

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


  /*
  ============================================================
  PROMOCIONES
  ============================================================
  */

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
    Si existen varias promociones
    vigentes para un producto,
    utilizar el menor precio.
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


  /*
  ============================================================
  PRODUCTOS Y STOCK
  ============================================================
  */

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


  /*
  ============================================================
  NUEVA VENTA
  ============================================================
  */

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


    this.subtotal.set(
      0
    );

    this.taxesValue.set(
      0
    );

    this.discountValue.set(
      0
    );


    this.appliedCombos.set([]);

    this.selectedComboId.set('');

    this.comboQuantity.set(1);


    /*
    Siempre empieza con una línea
    normal y completamente editable.
    */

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


  /*
  ============================================================
  SELECTOR COMBO
  ============================================================
  */

  updateComboSelection(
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


    this.selectedComboId.set(
      target.value
    );
  }


  updateComboQuantity(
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


    const quantity =
      Math.max(
        1,

        Math.floor(
          Number(
            target.value || 1
          )
        )
      );


    this.comboQuantity.set(
      quantity
    );
  }


  selectedCombo():
    Promotion | null {

    const id =
      this.selectedComboId();


    if (
      !id
    ) {

      return null;
    }


    return (

      this.comboPromotions()
        .find(
          promotion =>
            promotion._id === id
        )

      ?? null
    );
  }


  /*
  Precio normal actual del combo,
  utilizando los precios actuales
  de los productos.
  */

  selectedComboNormalTotal():
    number {

    const promotion =
      this.selectedCombo();


    if (
      !promotion
    ) {

      return 0;
    }


    let total =
      0;


    for (
      const comboItem
      of promotion.items || []
    ) {

      const productId =

        typeof comboItem.product ===
        'string'

          ? comboItem.product

          : comboItem.product
            ?._id || '';


      const product =
        this.products()
          .find(
            row =>
              row.product._id ===
              productId
          );


      if (
        product
      ) {

        total +=

          Number(
            product.product.salePrice
          )

          *

          Number(
            comboItem.quantity || 0
          )

          *

          this.comboQuantity();
      }
    }


    return (
      this.roundMoney(
        total
      )
    );
  }


  selectedComboPromotionalTotal():
    number {

    const promotion =
      this.selectedCombo();


    if (
      !promotion
    ) {

      return 0;
    }


    return (
      this.roundMoney(

        Number(
          promotion.promotionalPrice ||
          0
        )

        *

        this.comboQuantity()
      )
    );
  }


  /*
  ============================================================
  APLICAR COMBO
  ============================================================
  */

  applyCombo():
  void {

  this.clearMessages();


  const promotion =
    this.selectedCombo();


  if (
    !promotion
  ) {

    this.errorMessage.set(
      'Selecciona un combo.'
    );

    return;
  }


  const comboQuantity =
    this.comboQuantity();


  if (
    comboQuantity <= 0
  ) {

    this.errorMessage.set(
      'La cantidad del combo debe ser mayor que 0.'
    );

    return;
  }


  if (
    !promotion.items ||
    promotion.items.length < 2
  ) {

    this.errorMessage.set(
      'El combo seleccionado no contiene productos válidos.'
    );

    return;
  }


  /*
  ============================================================
  CANTIDADES YA SOLICITADAS

  Aquí NO prohibimos que Ribeye o Picaña
  ya estén en la venta.

  Solamente necesitamos conocer cuánto
  se está solicitando para comprobar stock.
  ============================================================
  */

  const requested =
    new Map<
      string,
      number
    >();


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


    if (
      productId &&
      quantity > 0
    ) {

      requested.set(

        productId,

        (
          requested.get(
            productId
          ) || 0
        )

        +

        quantity
      );
    }
  }


  /*
  ============================================================
  PREPARAR PRODUCTOS DEL COMBO
  ============================================================
  */

  const preparedItems:
    {
      product:
        SaleProduct;

      quantity:
        number;
    }[] = [];


  const comboProductIds =
    new Set<string>();


  for (
    const comboItem
    of promotion.items
  ) {

    const productId =

      typeof comboItem.product ===
      'string'

        ? comboItem.product

        : comboItem.product
          ?._id || '';


    if (
      !productId
    ) {

      this.errorMessage.set(
        'Uno de los productos del combo no es válido.'
      );

      return;
    }


    /*
    El propio combo no debe contener
    el mismo producto dos veces.
    */

    if (
      comboProductIds.has(
        productId
      )
    ) {

      this.errorMessage.set(
        'El combo contiene un producto repetido.'
      );

      return;
    }


    comboProductIds.add(
      productId
    );


    const product =
      this.products()
        .find(
          item =>
            item.product._id ===
            productId
        );


    if (
      !product
    ) {

      this.errorMessage.set(
        'Uno de los productos del combo ya no está disponible.'
      );

      return;
    }


    const requiredQuantity =

      Number(
        comboItem.quantity
      )

      *

      comboQuantity;


    if (
      requiredQuantity <= 0
    ) {

      this.errorMessage.set(
        `La cantidad de ${product.product.name} dentro del combo no es válida.`
      );

      return;
    }


    /*
    IMPORTANTE:

    Sumamos lo que ya estaba pedido +
    lo que agrega el combo.

    Ejemplo:
    Ribeye individual = 1
    Ribeye del combo  = 1
    Total solicitado  = 2
    */

    const alreadyRequested =
      requested.get(
        productId
      ) || 0;


    const totalRequested =
      alreadyRequested +
      requiredQuantity;


    if (
      totalRequested >
      product.stock
    ) {

      this.errorMessage.set(

        `Stock insuficiente para ${product.product.name}. ` +
        `La venta requiere en total ${totalRequested} ${product.product.unit} ` +
        `y existen ${product.stock} ${product.product.unit}.`
      );

      return;
    }


    /*
    Actualizar mapa para que también
    funcione si agregamos más combos.
    */

    requested.set(
      productId,
      totalRequested
    );


    preparedItems.push({

      product,

      quantity:
        requiredQuantity
    });
  }


  /*
  ============================================================
  PRECIO NORMAL ACTUAL
  ============================================================
  */

  const normalTotal =
    this.roundMoney(

      preparedItems.reduce(
        (
          total,
          item
        ) =>

          total +

          (
            Number(
              item.product.product
                .salePrice
            )

            *

            item.quantity
          ),

        0
      )
    );


  /*
  ============================================================
  PRECIO PROMOCIONAL
  ============================================================
  */

  const promotionalTotal =
    this.roundMoney(

      Number(
        promotion.promotionalPrice ||
        0
      )

      *

      comboQuantity
    );


  if (
    promotionalTotal <= 0
  ) {

    this.errorMessage.set(
      'El precio promocional del combo no es válido.'
    );

    return;
  }


  if (
    promotionalTotal >=
    normalTotal
  ) {

    this.errorMessage.set(

      `El combo ya no representa un ahorro con los precios actuales. ` +
      `Precio normal: ${normalTotal.toFixed(2)} USD.`
    );

    return;
  }


  /*
  ============================================================
  ELIMINAR SOLO FILAS VACÍAS

  Una fila que tenga Ribeye o Picaña
  NO se elimina.
  ============================================================
  */

  for (
    let index =
      this.items.length - 1;

    index >= 0;

    index--
  ) {

    const control =
      this.items.at(
        index
      );


    const productId =
      String(
        control
          .get('product')
          ?.value ?? ''
      );


    const isCombo =
      control
        .get('isComboItem')
        ?.value === true;


    if (
      !isCombo &&
      !productId
    ) {

      this.items.removeAt(
        index
      );
    }
  }


  /*
  ============================================================
  CREAR COMBO
  ============================================================
  */

  const comboKey =

    `combo-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}`;


  for (
    const item
    of preparedItems
  ) {

    this.addComboSaleItem(

      item.product.product,

      item.quantity,

      comboKey,

      promotion
    );
  }


  const savings =
    this.roundMoney(

      normalTotal -
      promotionalTotal
    );


  this.appliedCombos.update(
    current => [

      ...current,

      {

        key:
          comboKey,

        promotionId:
          promotion._id,

        title:
          promotion.title,

        quantity:
          comboQuantity,

        normalTotal,

        promotionalTotal,

        savings
      }
    ]
  );


  this.selectedComboId.set('');

  this.comboQuantity.set(1);


  this.recalculate();
}


  /*
  ============================================================
  COMPONENTE DEL COMBO
  ============================================================
  */

  private addComboSaleItem(
    product:
      Product,

    quantity:
      number,

    comboKey:
      string,

    promotion:
      Promotion
  ): void {

    const row =
      this.fb.group({

        product: [
          product._id,
          Validators.required
        ],

        quantity: [
          quantity,
          [
            Validators.required,
            Validators.min(0.001)
          ]
        ],

        unitPrice: [
          Number(
            product.salePrice
          ),
          [
            Validators.required,
            Validators.min(0)
          ]
        ],

        normalUnitPrice: [
          Number(
            product.salePrice
          )
        ],

        promotionId: [
          promotion._id
        ],

        promotionTitle: [
          promotion.title
        ],

        comboKey: [
          comboKey
        ],

        isComboItem: [
          true
        ]
      });


    /*
    Solo las líneas generadas por
    un combo quedan bloqueadas.
    */

    row.controls
      .product
      .disable({
        emitEvent:
          false
      });


    row.controls
      .quantity
      .disable({
        emitEvent:
          false
      });


    row.controls
      .unitPrice
      .disable({
        emitEvent:
          false
      });


    this.items.push(
      row
    );


    this.recalculate();
  }


  /*
  ============================================================
  PRODUCTO NORMAL
  ============================================================
  */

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
        ],

        comboKey: [
          ''
        ],

        isComboItem: [
          false
        ]
      });


    /*
    Producto normal:
    NO deshabilitamos ningún control.
    */


    row.controls
      .product
      .valueChanges
      .subscribe(
        productId => {

          /*
          Primero tratar el valor vacío.
          */

          if (
            !productId
          ) {

            this.resetPriceData(
              row
            );

            this.recalculate();

            return;
          }


          /*
          Evitar producto duplicado.
          */

          /*
Impedimos repetir dos líneas NORMALES
del mismo producto.

Pero una línea normal SÍ puede coincidir
con un producto perteneciente a un combo.

Ejemplo permitido:

Combo Parrillero:
  Ribeye 1
  Picaña 1

+

Ribeye adicional 1
*/

const duplicated =
  this.items.controls
    .some(
      control => {

        if (
          control === row
        ) {

          return false;
        }


        const otherIsCombo =
          control
            .get('isComboItem')
            ?.value === true;


        /*
        Si la otra línea pertenece
        al combo, NO es una duplicación
        inválida.
        */

        if (
          otherIsCombo
        ) {

          return false;
        }


        return (

          String(
            control
              .get('product')
              ?.value ?? ''
          ) ===
          productId
        );
      }
    );


          if (
            duplicated
          ) {

            const product =
              this.products()
                .find(
                  item =>
                    item.product._id ===
                    productId
                );


            this.errorMessage.set(

              `${product?.product.name || 'Este producto'} ya está incluido en la venta.`
            );


            row.controls
              .product
              .setValue(
                '',
                {
                  emitEvent:
                    false
                }
              );


            this.resetPriceData(
              row
            );


            this.recalculate();

            return;
          }


          this.errorMessage.set('');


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
              selected.product.salePrice
            );


          row.controls
            .normalUnitPrice
            .setValue(
              normalPrice,
              {
                emitEvent:
                  false
              }
            );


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
                  promotion.promotionalPrice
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


  /*
  Limpiar precio/promoción de una
  fila normal.
  */

  private resetPriceData(
    row:
      any
  ): void {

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
  }


  /*
  ============================================================
  ELIMINAR PRODUCTO NORMAL
  ============================================================
  */

  removeItem(
    index:
      number
  ): void {

    if (
      this.isComboItem(
        index
      )
    ) {

      return;
    }


    /*
    Si solamente queda una línea normal,
    en lugar de dejar datos visualmente
    antiguos, la dejamos totalmente vacía.
    */

    if (
      this.items.length === 1
    ) {

      const row =
        this.items.at(
          index
        );


      row.reset(
        {

          product:
            '',

          quantity:
            1,

          unitPrice:
            0,

          normalUnitPrice:
            0,

          promotionId:
            '',

          promotionTitle:
            '',

          comboKey:
            '',

          isComboItem:
            false
        },
        {
          emitEvent:
            false
        }
      );


      this.recalculate();

      return;
    }


    this.items.removeAt(
      index
    );


    /*
    Si por alguna circunstancia no
    queda ninguna línea, generar una
    nueva normal.
    */

    if (
      this.items.length === 0
    ) {

      this.addItem();

      return;
    }


    this.recalculate();
  }


  /*
  ============================================================
  COMBO HELPERS
  ============================================================
  */

  isComboItem(
    index:
      number
  ): boolean {

    return (
      this.items
        .at(index)
        .get('isComboItem')
        ?.value ===
      true
    );
  }


  comboTitleForItem(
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


  removeCombo(
    comboKey:
      string
  ): void {

    for (
      let index =
        this.items.length - 1;

      index >= 0;

      index--
    ) {

      const rowComboKey =
        String(
          this.items
            .at(index)
            .get('comboKey')
            ?.value ?? ''
        );


      if (
        rowComboKey ===
        comboKey
      ) {

        this.items.removeAt(
          index
        );
      }
    }


    this.appliedCombos.update(
      current =>
        current.filter(
          combo =>
            combo.key !==
            comboKey
        )
    );


    if (
      this.items.length === 0
    ) {

      this.addItem();
    }


    this.recalculate();
  }


  /*
  ============================================================
  CÁLCULOS
  ============================================================
  */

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
      this.roundMoney(
        value
      )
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
      this.roundMoney(
        quantity *
        unitPrice
      )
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


  /*
  ============================================================
  PROMOCIÓN INDIVIDUAL
  ============================================================
  */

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


  /*
  ============================================================
  VALIDAR STOCK
  ============================================================
  */

  validateStock():
    boolean {

    const requested =
      new Map<
        string,
        number
      >();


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


      if (
        !productId
      ) {

        this.errorMessage.set(
          'Debes seleccionar todos los productos de la venta.'
        );

        return false;
      }


      if (
        quantity <= 0
      ) {

        this.errorMessage.set(
          'Todas las cantidades deben ser mayores que 0.'
        );

        return false;
      }


      requested.set(

        productId,

        (
          requested.get(
            productId
          ) || 0
        )

        +

        quantity
      );
    }


    for (
      const [
        productId,
        quantity
      ]
      of requested.entries()
    ) {

      const product =
        this.products()
          .find(
            item =>
              item.product._id ===
              productId
          );


      if (
        !product
      ) {

        this.errorMessage.set(
          'Uno de los productos seleccionados no es válido.'
        );

        return false;
      }


      if (
        quantity >
        product.stock
      ) {

        this.errorMessage.set(

          `Stock insuficiente para ${product.product.name}. ` +
          `Solicitado: ${quantity} ${product.product.unit}. ` +
          `Disponible: ${product.stock} ${product.product.unit}.`
        );

        return false;
      }
    }


    return true;
  }

  /*
============================================================
CONSOLIDAR PRODUCTOS ANTES DE ENVIAR AL BACKEND
============================================================

Visualmente podemos tener:

Ribeye combo      1 × $12
Ribeye adicional  1 × $10.20

Pero el backend recibirá UNA sola línea:

Ribeye
cantidad: 2
precio unitario equivalente: $11.10

Así respetamos la regla del backend que impide
productos repetidos y conservamos exactamente
el valor económico de la venta.
*/

private buildConsolidatedSaleItems():
  SalePayload['items'] {

  interface ConsolidatedItem {

    product:
      string;

    quantity:
      number;

    amount:
      number;

    originalAmount:
      number;

    promotionIds:
      Set<string>;

    promotionTitles:
      Set<string>;

    sourceCount:
      number;

    promotedSourceCount:
      number;
  }


  const consolidated =
    new Map<
      string,
      ConsolidatedItem
    >();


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


    const unitPrice =
      Number(
        control
          .get('unitPrice')
          ?.value ?? 0
      );


    const normalUnitPrice =
      Number(
        control
          .get('normalUnitPrice')
          ?.value ?? unitPrice
      );


    const promotionId =
      String(
        control
          .get('promotionId')
          ?.value ?? ''
      );


    const promotionTitle =
      String(
        control
          .get('promotionTitle')
          ?.value ?? ''
      );


    if (
      !productId ||
      quantity <= 0
    ) {

      continue;
    }


    let entry =
      consolidated.get(
        productId
      );


    if (
      !entry
    ) {

      entry = {

        product:
          productId,

        quantity:
          0,

        amount:
          0,

        originalAmount:
          0,

        promotionIds:
          new Set<string>(),

        promotionTitles:
          new Set<string>(),

        sourceCount:
          0,

        promotedSourceCount:
          0
      };


      consolidated.set(
        productId,
        entry
      );
    }


    entry.quantity +=
      quantity;


    entry.amount +=
      quantity *
      unitPrice;


    entry.originalAmount +=
      quantity *
      normalUnitPrice;


    entry.sourceCount +=
      1;


    if (
      promotionId
    ) {

      entry.promotionIds.add(
        promotionId
      );


      entry.promotedSourceCount +=
        1;
    }


    if (
      promotionTitle
    ) {

      entry.promotionTitles.add(
        promotionTitle
      );
    }
  }


  return (
    Array
      .from(
        consolidated.values()
      )

      .map(
        entry => {

          /*
          Precio unitario promedio ponderado.

          Ejemplo:
          1 Ribeye combo     = $12.00
          1 Ribeye promo     = $10.20

          Total económico    = $22.20
          Cantidad           = 2
          Precio equivalente = $11.10
          */

          const unitPrice =
            this.roundPrecision(

              entry.amount /
              entry.quantity,

              6
            );


          const originalUnitPrice =
            this.roundPrecision(

              entry.originalAmount /
              entry.quantity,

              6
            );


          /*
          Solo conservamos un promotionId
          si TODAS las líneas consolidadas
          pertenecían exactamente a la
          misma promoción.

          Si se mezclan combo + promoción
          individual, no atribuimos toda la
          línea a una sola promoción.
          */

          const onePromotionOnly =

            entry.promotionIds.size === 1 &&

            entry.promotedSourceCount ===
            entry.sourceCount;


          const promotionId =

            onePromotionOnly

              ? Array
                .from(
                  entry.promotionIds
                )[0]

              : undefined;


          const promotionTitle =

            onePromotionOnly &&

            entry.promotionTitles.size === 1

              ? Array
                .from(
                  entry.promotionTitles
                )[0]

              : undefined;


          return {

            product:
              entry.product,

            quantity:
              this.roundPrecision(
                entry.quantity,
                6
              ),

            unitPrice,

            promotionId,

            promotionTitle,

            originalUnitPrice
          };
        }
      )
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

    const consolidatedItems =
  this.buildConsolidatedSaleItems();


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
  consolidatedItems,

      taxes:
        Number(
          value.taxes || 0
        ),

      discount:
        this.totalDiscount(),

      paymentMethod:
        value.paymentMethod ||
        'CASH',

      notes:
        value.notes || ''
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


  /*
  ============================================================
  ANULAR
  ============================================================
  */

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


    if (
      !confirmed
    ) {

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


  /*
  ============================================================
  FILTROS
  ============================================================
  */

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


  /*
  ============================================================
  HELPERS
  ============================================================
  */

  private roundPrecision(
  value:
    number,

  decimals:
    number
): number {

  const factor =
    Math.pow(
      10,
      decimals
    );


  return (
    Math.round(
      (
        value +
        Number.EPSILON
      ) *
      factor
    ) /
    factor
  );
}

  private roundMoney(
    value:
      number
  ): number {

    return (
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