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
  ProductService
} from '../../../core/services/product';

import {
  PromotionService
} from '../../../core/services/promotion';

import {
  Product
} from '../../../core/models/product.model';

import {
  Promotion,
  PromotionPayload,
  PromotionType
} from '../../../core/models/promotion.model';


@Component({
  selector: 'app-admin-promotions',

  imports: [
    CurrencyPipe,
    DatePipe,
    ReactiveFormsModule
  ],

  templateUrl: './promotions.html',

  styleUrl: './promotions.css'
})
export class Promotions implements OnInit {

  private readonly fb =
    new FormBuilder();


  /*
  ============================================================
  DATOS
  ============================================================
  */

  readonly promotions =
    signal<Promotion[]>([]);

  readonly products =
    signal<Product[]>([]);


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

  readonly editingPromotion =
    signal<Promotion | null>(null);

  readonly errorMessage =
    signal('');

  readonly successMessage =
    signal('');

  readonly search =
    signal('');

  readonly statusFilter =
    signal('');

  readonly typeFilter =
    signal('');


  /*
  ============================================================
  CÁLCULO REACTIVO DEL COMBO
  ============================================================
  */

  readonly comboBasePriceValue =
    signal(0);


  /*
  ============================================================
  FILTRO DE PROMOCIONES
  ============================================================
  */

  readonly filteredPromotions =
    computed(() => {

      const term =
        this.search()
          .trim()
          .toLowerCase();

      const status =
        this.statusFilter();

      const type =
        this.typeFilter();


      return this.promotions()
        .filter(
          promotion => {

            const productName =

              typeof promotion.product === 'object' &&
              promotion.product

                ? promotion.product.name

                : '';


            const matchesText =

              !term ||

              promotion.title
                .toLowerCase()
                .includes(term) ||

              promotion.code
                .toLowerCase()
                .includes(term) ||

              productName
                .toLowerCase()
                .includes(term);


            const matchesStatus =

              !status ||

              promotion.lifecycleStatus ===
              status;


            const matchesType =

              !type ||

              promotion.type ===
              type;


            return (
              matchesText &&
              matchesStatus &&
              matchesType
            );
          }
        );
    });


  /*
  ============================================================
  FORMULARIO
  ============================================================
  */

  readonly promotionForm =
    this.fb.group({

      title: [
        '',
        [
          Validators.required,
          Validators.minLength(3)
        ]
      ],

      description: [
        ''
      ],

      type: [
        'PERCENTAGE',
        Validators.required
      ],

      product: [
        ''
      ],

      discountPercentage: [
        0
      ],

      promotionalPrice: [
        0
      ],

      startDate: [
        '',
        Validators.required
      ],

      endDate: [
        '',
        Validators.required
      ],

      imageUrl: [
        ''
      ],

      publicVisible: [
        true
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

    private promotionService:
      PromotionService
  ) {}


  /*
  ============================================================
  INICIO
  ============================================================
  */

  ngOnInit():
    void {

    this.loadProducts();

    this.loadPromotions();


    this.promotionForm
      .controls
      .type
      .valueChanges
      .subscribe(
        value => {

          this.handleTypeChange(
            this.normalizeType(
              value
            )
          );
        }
      );
  }


  /*
  ============================================================
  ITEMS DEL COMBO
  ============================================================
  */

  get items():
    FormArray {

    return (
      this.promotionForm
        .controls
        .items
    );
  }


  /*
  ============================================================
  CARGAR PROMOCIONES
  ============================================================
  */

  loadPromotions():
    void {

    this.loading.set(
      true
    );


    this.promotionService
      .getPromotions()
      .subscribe({

        next: response => {

          this.promotions.set(
            response.promotions
          );


          this.loading.set(
            false
          );
        },


        error: error => {

          console.error(
            'Error cargando promociones:',
            error
          );


          this.errorMessage.set(
            'No fue posible cargar las promociones.'
          );


          this.loading.set(
            false
          );
        }
      });
  }


  /*
  ============================================================
  CARGAR PRODUCTOS
  ============================================================
  */

  private loadProducts():
    void {

    this.productService
      .getProducts()
      .subscribe({

        next: response => {

          this.products.set(

            response.products
              .filter(
                product =>
                  product.active
              )
          );


          /*
          Si ya existe un combo abierto,
          recalculamos cuando los productos
          terminan de cargar.
          */

          if (
            this.normalizeType(
              this.promotionForm
                .controls
                .type
                .value
            ) === 'COMBO'
          ) {

            this.recalculateComboBasePrice();
          }
        },


        error: error => {

          console.error(
            'Error cargando productos:',
            error
          );
        }
      });
  }


  /*
  ============================================================
  CREAR NUEVA PROMOCIÓN
  ============================================================
  */

  openCreate():
    void {

    this.clearMessages();


    this.editingPromotion.set(
      null
    );


    /*
    Eliminamos cualquier dato de
    un combo anterior.
    */

    this.items.clear();

    this.comboBasePriceValue.set(
      0
    );


    const start =
      new Date();


    const end =
      new Date();


    end.setDate(
      end.getDate() + 7
    );


    /*
    emitEvent:false evita disparar
    handleTypeChange mientras se
    reinicia el formulario.
    */

    this.promotionForm.reset(
      {

        title:
          '',

        description:
          '',

        type:
          'PERCENTAGE',

        product:
          '',

        discountPercentage:
          0,

        promotionalPrice:
          0,

        startDate:
          this.localDateTime(
            start
          ),

        endDate:
          this.localDateTime(
            end
          ),

        imageUrl:
          '',

        publicVisible:
          true
      },
      {
        emitEvent:
          false
      }
    );


    this.formVisible.set(
      true
    );
  }


  /*
  ============================================================
  EDITAR PROMOCIÓN
  ============================================================
  */

  openEdit(
    promotion:
      Promotion
  ): void {

    this.clearMessages();


    this.editingPromotion.set(
      promotion
    );


    /*
    Muy importante:
    limpiar filas anteriores ANTES
    de cargar la promoción.
    */

    this.items.clear();

    this.comboBasePriceValue.set(
      0
    );


    const productId =

      typeof promotion.product ===
      'string'

        ? promotion.product

        : promotion.product
          ?._id || '';


    /*
    emitEvent:false impide que
    type = COMBO dispare automáticamente
    handleTypeChange y cree dos filas
    vacías.
    */

    this.promotionForm.patchValue(
      {

        title:
          promotion.title || '',

        description:
          promotion.description || '',

        type:
          promotion.type,

        product:

          promotion.type ===
          'COMBO'

            ? ''

            : productId,

        discountPercentage:

          promotion.type ===
          'PERCENTAGE'

            ? Number(
              promotion
                .discountPercentage || 0
            )

            : 0,

        promotionalPrice:

          promotion.type ===
          'PERCENTAGE'

            ? 0

            : Number(
              promotion
                .promotionalPrice || 0
            ),

        startDate:
          this.localDateTime(
            new Date(
              promotion.startDate
            )
          ),

        endDate:
          this.localDateTime(
            new Date(
              promotion.endDate
            )
          ),

        imageUrl:
          promotion.imageUrl || '',

        publicVisible:
          promotion.publicVisible
      },
      {
        emitEvent:
          false
      }
    );


    /*
    Si es COMBO cargamos únicamente
    los productos que realmente
    pertenecen a la promoción.
    */

    if (
      promotion.type ===
      'COMBO'
    ) {

      const existingItems =
        promotion.items || [];


      existingItems
        .forEach(
          item => {

            const productId =

              typeof item.product ===
              'string'

                ? item.product

                : item.product
                  ?._id || '';


            this.addComboItem(
              productId,

              Number(
                item.quantity || 1
              )
            );
          }
        );


      /*
      Por seguridad, todo combo debe
      tener al menos dos filas.
      */

      while (
        this.items.length < 2
      ) {

        this.addComboItem();
      }


      this.recalculateComboBasePrice();
    }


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


    this.editingPromotion.set(
      null
    );


    this.items.clear();

    this.comboBasePriceValue.set(
      0
    );
  }


  /*
  ============================================================
  CAMBIO DE TIPO
  ============================================================
  */

  private handleTypeChange(
    type:
      PromotionType
  ): void {

    /*
    ------------------------------------------------------------
    COMBO
    ------------------------------------------------------------
    */

    if (
      type ===
      'COMBO'
    ) {

      this.promotionForm
        .controls
        .product
        .setValue(
          '',
          {
            emitEvent:
              false
          }
        );


      this.promotionForm
        .controls
        .discountPercentage
        .setValue(
          0,
          {
            emitEvent:
              false
          }
        );


      this.promotionForm
        .controls
        .promotionalPrice
        .setValue(
          0,
          {
            emitEvent:
              false
          }
        );


      /*
      Siempre empezamos un nuevo combo
      desde cero al cambiar manualmente
      el tipo.
      */

      this.items.clear();


      this.addComboItem();

      this.addComboItem();


      this.recalculateComboBasePrice();


      return;
    }


    /*
    Si ya no es combo, limpiamos
    todos sus productos.
    */

    this.items.clear();

    this.comboBasePriceValue.set(
      0
    );


    /*
    ------------------------------------------------------------
    DESCUENTO PORCENTUAL
    ------------------------------------------------------------
    */

    if (
      type ===
      'PERCENTAGE'
    ) {

      this.promotionForm
        .controls
        .promotionalPrice
        .setValue(
          0,
          {
            emitEvent:
              false
          }
        );


      return;
    }


    /*
    ------------------------------------------------------------
    PRECIO ESPECIAL
    ------------------------------------------------------------
    */

    if (
      type ===
      'FIXED_PRICE'
    ) {

      this.promotionForm
        .controls
        .discountPercentage
        .setValue(
          0,
          {
            emitEvent:
              false
          }
        );


      this.promotionForm
        .controls
        .promotionalPrice
        .setValue(
          0,
          {
            emitEvent:
              false
          }
        );
    }
  }


  /*
  ============================================================
  AGREGAR PRODUCTO AL COMBO
  ============================================================
  */

  addComboItem(
    product:
      string = '',

    quantity:
      number = 1
  ): void {

    const row =
      this.fb.group({

        product: [
          product,
          Validators.required
        ],

        quantity: [
          quantity,
          [
            Validators.required,
            Validators.min(
              0.001
            )
          ]
        ]
      });


    /*
    Cualquier cambio en producto o
    cantidad recalcula inmediatamente
    el precio normal del combo.
    */

    row.valueChanges
      .subscribe(
        () => {

          this.recalculateComboBasePrice();
        }
      );


    this.items.push(
      row
    );


    this.recalculateComboBasePrice();
  }


  /*
  ============================================================
  ELIMINAR PRODUCTO DEL COMBO
  ============================================================
  */

  removeComboItem(
    index:
      number
  ): void {

    /*
    El combo debe conservar
    como mínimo dos productos.
    */

    if (
      this.items.length <= 2
    ) {

      return;
    }


    this.items.removeAt(
      index
    );


    this.recalculateComboBasePrice();
  }


  /*
  ============================================================
  GUARDAR PROMOCIÓN
  ============================================================
  */

  save():
  void {

  this.clearMessages();


  const value =
    this.promotionForm
      .getRawValue();


  const type:
    PromotionType =
    this.normalizeType(
      value.type
    );


  /*
  ============================================================
  VALIDACIONES GENERALES
  ============================================================
  */

  const title =
    String(
      value.title || ''
    ).trim();


  if (
    title.length < 3
  ) {

    this.errorMessage.set(
      'El título debe tener al menos 3 caracteres.'
    );

    return;
  }


  if (
    !value.startDate ||
    !value.endDate
  ) {

    this.errorMessage.set(
      'Debes indicar la fecha de inicio y finalización.'
    );

    return;
  }


  /*
  ============================================================
  FECHAS
  ============================================================
  */

  const start =
    new Date(
      value.startDate
    );


  const end =
    new Date(
      value.endDate
    );


  if (
    Number.isNaN(
      start.getTime()
    ) ||
    Number.isNaN(
      end.getTime()
    )
  ) {

    this.errorMessage.set(
      'Las fechas de la promoción no son válidas.'
    );

    return;
  }


  if (
    end <= start
  ) {

    this.errorMessage.set(
      'La fecha de finalización debe ser posterior a la fecha de inicio.'
    );

    return;
  }


  /*
  ============================================================
  PAYLOAD BASE
  ============================================================
  */

  const payload:
    PromotionPayload = {

    title,

    description:
      String(
        value.description || ''
      ).trim(),

    type,

    startDate:
      start.toISOString(),

    endDate:
      end.toISOString(),

    imageUrl:
      String(
        value.imageUrl || ''
      ).trim(),

    publicVisible:
      value.publicVisible ?? true
  };


  /*
  ============================================================
  PROMOCIÓN POR PORCENTAJE
  ============================================================
  */

  if (
    type ===
    'PERCENTAGE'
  ) {

    const productId =
      String(
        value.product || ''
      );


    const percentage =
      Number(
        value.discountPercentage || 0
      );


    if (
      !productId
    ) {

      this.errorMessage.set(
        'Debes seleccionar un producto.'
      );

      return;
    }


    if (
      percentage <= 0 ||
      percentage > 100
    ) {

      this.errorMessage.set(
        'El porcentaje debe ser mayor que 0 y menor o igual a 100.'
      );

      return;
    }


    payload.product =
      productId;


    payload.discountPercentage =
      percentage;
  }


  /*
  ============================================================
  PRECIO ESPECIAL
  ============================================================
  */

  if (
    type ===
    'FIXED_PRICE'
  ) {

    const productId =
      String(
        value.product || ''
      );


    const promotionalPrice =
      Number(
        value.promotionalPrice || 0
      );


    if (
      !productId
    ) {

      this.errorMessage.set(
        'Debes seleccionar un producto.'
      );

      return;
    }


    const product =
      this.products()
        .find(
          item =>
            item._id ===
            productId
        );


    if (
      !product
    ) {

      this.errorMessage.set(
        'El producto seleccionado no es válido.'
      );

      return;
    }


    const normalPrice =
      Number(
        product.salePrice
      );


    if (
      promotionalPrice <= 0
    ) {

      this.errorMessage.set(
        'El precio promocional debe ser mayor que 0.'
      );

      return;
    }


    if (
      promotionalPrice >=
      normalPrice
    ) {

      this.errorMessage.set(

        `El precio promocional debe ser menor que el precio normal (${normalPrice.toFixed(2)} USD).`
      );

      return;
    }


    payload.product =
      productId;


    payload.promotionalPrice =
      promotionalPrice;
  }


  /*
  ============================================================
  COMBO
  ============================================================
  */

  if (
    type ===
    'COMBO'
  ) {

    if (
      this.items.length < 2
    ) {

      this.errorMessage.set(
        'El combo debe contener al menos dos productos.'
      );

      return;
    }


    const comboItems =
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
              )
          })
        );


    /*
    Comprobar filas incompletas.
    */

    const invalidItem =
      comboItems.find(
        item =>
          !item.product ||
          item.quantity <= 0
      );


    if (
      invalidItem
    ) {

      this.errorMessage.set(
        'Selecciona un producto y una cantidad válida en todas las filas del combo.'
      );

      return;
    }


    /*
    Evitar productos repetidos.
    */

    const productIds =
      comboItems.map(
        item =>
          item.product
      );


    const uniqueProducts =
      new Set(
        productIds
      );


    if (
      uniqueProducts.size !==
      productIds.length
    ) {

      this.errorMessage.set(
        'No puedes incluir el mismo producto más de una vez en el combo.'
      );

      return;
    }


    /*
    Calcular nuevamente precio normal.
    */

    this.recalculateComboBasePrice();


    const normalPrice =
      this.comboBasePrice();


    const promotionalPrice =
      Number(
        value.promotionalPrice || 0
      );


    if (
      normalPrice <= 0
    ) {

      this.errorMessage.set(
        'No fue posible calcular el precio normal del combo.'
      );

      return;
    }


    if (
      promotionalPrice <= 0
    ) {

      this.errorMessage.set(
        'El precio del combo debe ser mayor que 0.'
      );

      return;
    }


    if (
      promotionalPrice >=
      normalPrice
    ) {

      this.errorMessage.set(

        `El precio del combo debe ser menor que el precio normal (${normalPrice.toFixed(2)} USD).`
      );

      return;
    }


    payload.items =
      comboItems;


    payload.promotionalPrice =
      promotionalPrice;
  }


  /*
  ============================================================
  ENVIAR AL BACKEND
  ============================================================
  */

  this.saving.set(
    true
  );


  const current =
    this.editingPromotion();


  const operation =

    current

      ? this.promotionService
        .updatePromotion(
          current._id,
          payload
        )

      : this.promotionService
        .createPromotion(
          payload
        );


  operation.subscribe({

    next: () => {

      this.saving.set(
        false
      );


      this.successMessage.set(

        current

          ? 'Promoción actualizada correctamente.'

          : 'Promoción creada correctamente.'
      );


      this.closeForm();


      this.loadPromotions();
    },


    error: error => {

      console.error(
        'Error guardando promoción:',
        error
      );


      this.saving.set(
        false
      );


      /*
      Mostramos el mensaje real
      enviado por el backend.
      */

      this.errorMessage.set(

        error.error
          ?.message ||

        error.error
          ?.error ||

        'No fue posible guardar la promoción.'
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
    promotion:
      Promotion
  ): void {

    this.clearMessages();


    const confirmed =
      window.confirm(
        `¿Deseas desactivar "${promotion.title}"?`
      );


    if (
      !confirmed
    ) {

      return;
    }


    this.promotionService
      .deactivatePromotion(
        promotion._id
      )
      .subscribe({

        next: () => {

          this.successMessage.set(
            'Promoción desactivada correctamente.'
          );


          this.loadPromotions();
        },


        error: error => {

          console.error(
            'Error desactivando promoción:',
            error
          );


          this.errorMessage.set(

            error.error
              ?.message ||

            'No fue posible desactivar la promoción.'
          );
        }
      });
  }


  /*
  ============================================================
  ACTIVAR
  ============================================================
  */

  activate(
    promotion:
      Promotion
  ): void {

    this.clearMessages();


    const confirmed =
      window.confirm(
        `¿Deseas activar "${promotion.title}"?`
      );


    if (
      !confirmed
    ) {

      return;
    }


    this.promotionService
      .activatePromotion(
        promotion._id
      )
      .subscribe({

        next: () => {

          this.successMessage.set(
            'Promoción activada correctamente.'
          );


          this.loadPromotions();
        },


        error: error => {

          console.error(
            'Error activando promoción:',
            error
          );


          this.errorMessage.set(

            error.error
              ?.message ||

            'No fue posible activar la promoción.'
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
  }


  updateTypeFilter(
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


    this.typeFilter.set(
      target.value
    );
  }


  /*
  ============================================================
  ETIQUETA DE TIPO
  ============================================================
  */

  typeLabel(
    type:
      PromotionType
  ): string {

    switch (
      type
    ) {

      case 'PERCENTAGE':

        return 'Descuento';


      case 'FIXED_PRICE':

        return 'Precio especial';


      case 'COMBO':

        return 'Combo';


      default:

        return type;
    }
  }


  /*
  ============================================================
  ETIQUETA DE ESTADO
  ============================================================
  */

  statusLabel(
    status?:
      string
  ): string {

    switch (
      status
    ) {

      case 'ACTIVE':

        return 'Vigente';


      case 'SCHEDULED':

        return 'Programada';


      case 'EXPIRED':

        return 'Vencida';


      case 'DISABLED':

        return 'Desactivada';


      default:

        return status || '—';
    }
  }


  /*
  ============================================================
  NOMBRE DEL PRODUCTO
  ============================================================
  */

  productName(
    promotion:
      Promotion
  ): string {

    if (
      promotion.type ===
      'COMBO'
    ) {

      return (
        `${promotion.items?.length || 0} productos`
      );
    }


    if (
      typeof promotion.product ===
      'object' &&
      promotion.product
    ) {

      return (
        promotion.product.name
      );
    }


    return '—';
  }


  /*
  ============================================================
  PRECIO DEL PRODUCTO SELECCIONADO
  ============================================================
  */

  selectedProductPrice():
    number {

    const id =
      this.promotionForm
        .controls
        .product
        .value;


    if (
      !id
    ) {

      return 0;
    }


    return (
      this.products()
        .find(
          product =>
            product._id ===
            id
        )
        ?.salePrice ?? 0
    );
  }


  /*
  ============================================================
  PREVISUALIZACIÓN DE DESCUENTO
  ============================================================
  */

  percentagePreview():
    number {

    const base =
      this.selectedProductPrice();


    const percentage =
      Number(
        this.promotionForm
          .controls
          .discountPercentage
          .value || 0
      );


    return (
      this.roundMoney(
        base *
        (
          1 -
          percentage / 100
        )
      )
    );
  }


  /*
  ============================================================
  RECALCULAR PRECIO NORMAL DEL COMBO
  ============================================================
  */

  private recalculateComboBasePrice():
    void {

    let total =
      0;


    this.items.controls
      .forEach(
        control => {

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
                  item._id ===
                  productId
              );


          if (
            product
          ) {

            total +=
              Number(
                product.salePrice
              ) *
              quantity;
          }
        }
      );


    this.comboBasePriceValue.set(
      this.roundMoney(
        total
      )
    );
  }


  /*
  ============================================================
  PRECIO NORMAL DEL COMBO
  ============================================================
  */

  comboBasePrice():
    number {

    return (
      this.comboBasePriceValue()
    );
  }


  /*
  ============================================================
  NORMALIZAR TIPO
  ============================================================
  */

  private normalizeType(
    value:
      string | null | undefined
  ): PromotionType {

    switch (
      value
    ) {

      case 'FIXED_PRICE':

        return 'FIXED_PRICE';


      case 'COMBO':

        return 'COMBO';


      case 'PERCENTAGE':

        return 'PERCENTAGE';


      default:

        return 'PERCENTAGE';
    }
  }


  /*
  ============================================================
  REDONDEAR MONEDA
  ============================================================
  */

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


  /*
  ============================================================
  CONVERTIR FECHA PARA DATETIME-LOCAL
  ============================================================
  */

  private localDateTime(
    date:
      Date
  ): string {

    const year =
      date.getFullYear();


    const month =
      String(
        date.getMonth() + 1
      )
        .padStart(
          2,
          '0'
        );


    const day =
      String(
        date.getDate()
      )
        .padStart(
          2,
          '0'
        );


    const hours =
      String(
        date.getHours()
      )
        .padStart(
          2,
          '0'
        );


    const minutes =
      String(
        date.getMinutes()
      )
        .padStart(
          2,
          '0'
        );


    return (
      `${year}-${month}-${day}` +
      `T${hours}:${minutes}`
    );
  }


  /*
  ============================================================
  LIMPIAR MENSAJES
  ============================================================
  */

  private clearMessages():
    void {

    this.errorMessage.set(
      ''
    );


    this.successMessage.set(
      ''
    );
  }
}