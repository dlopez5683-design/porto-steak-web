import { Component, OnInit, computed, signal } from '@angular/core';

import { CurrencyPipe, DatePipe } from '@angular/common';

import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { ProductService } from '../../../core/services/product';

import { SupplierService } from '../../../core/services/supplier';

import { PurchaseService } from '../../../core/services/purchase';

import { Product } from '../../../core/models/product.model';

import { Purchase, PurchasePayload } from '../../../core/models/purchase.model';

import { Supplier, SupplierPayload } from '../../../core/models/supplier.model';

@Component({
  selector: 'app-purchases',

  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule],

  templateUrl: './purchases.html',

  styleUrl: './purchases.css',
})
export class Purchases implements OnInit {
  /*
    ============================================================
    FORM BUILDER
    ============================================================
    */

  private readonly fb = new FormBuilder();

  /*
    ============================================================
    SIGNALS PRINCIPALES
    ============================================================
    */

  readonly purchases = signal<Purchase[]>([]);

  readonly products = signal<Product[]>([]);

  readonly suppliers = signal<Supplier[]>([]);

  readonly loading = signal(true);

  readonly saving = signal(false);

  readonly formVisible = signal(false);

  readonly supplierFormVisible = signal(false);

  readonly savingSupplier = signal(false);

  readonly errorMessage = signal('');

  readonly successMessage = signal('');

  readonly statusFilter = signal('');

  readonly search = signal('');

  /*
    ============================================================
    SIGNALS PARA CÁLCULOS
    ============================================================
    */

  readonly subtotal = signal(0);

  readonly taxesValue = signal(0);

  readonly discountValue = signal(0);

  /*
    ============================================================
    TOTAL REACTIVO
    ============================================================
    */

  readonly total = computed(() =>
    Math.max(
      0,

      this.subtotal() + this.taxesValue() - this.discountValue(),
    ),
  );

  /*
    ============================================================
    FILTRAR COMPRAS
    ============================================================
    */

  readonly filteredPurchases = computed(() => {
    const term = this.search().trim().toLowerCase();

    if (!term) {
      return this.purchases();
    }

    return this.purchases().filter((purchase) => {
      const supplierName = purchase.supplier?.businessName || purchase.supplier?.name || '';

      const invoiceNumber = purchase.invoiceNumber || '';

      return (
        purchase.purchaseNumber.toLowerCase().includes(term) ||
        supplierName.toLowerCase().includes(term) ||
        invoiceNumber.toLowerCase().includes(term)
      );
    });
  });

  /*
    ============================================================
    FORMULARIO DE COMPRA
    ============================================================
    */

  readonly purchaseForm = this.fb.group({
    supplier: ['', Validators.required],

    invoiceNumber: [''],

    purchaseDate: [this.today(), Validators.required],

    taxes: [0, [Validators.required, Validators.min(0)]],

    discount: [0, [Validators.required, Validators.min(0)]],

    paymentMethod: ['CASH', Validators.required],

    paymentStatus: ['PAID', Validators.required],

    notes: [''],

    items: this.fb.array([]),
  });

  readonly supplierForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],

    businessName: [''],

    identification: [''],

    phone: [''],

    email: ['', [Validators.email]],

    address: [''],
  });

  /*
    ============================================================
    CONSTRUCTOR
    ============================================================
    */

  constructor(
    private productService: ProductService,

    private supplierService: SupplierService,

    private purchaseService: PurchaseService,
  ) {
    /*
        Cada vez que cambien los impuestos,
        actualizamos el signal taxesValue.
        */

    this.purchaseForm.controls.taxes.valueChanges.subscribe((value) => {
      this.taxesValue.set(Number(value || 0));
    });

    /*
        Cada vez que cambie el descuento,
        actualizamos discountValue.
        */

    this.purchaseForm.controls.discount.valueChanges.subscribe((value) => {
      this.discountValue.set(Number(value || 0));
    });
  }

  /*
    ============================================================
    INICIO DEL COMPONENTE
    ============================================================
    */

  ngOnInit(): void {
    this.loadSupportData();

    this.loadPurchases();
  }

  /*
    ============================================================
    ACCESO AL FORM ARRAY DE PRODUCTOS
    ============================================================
    */

  get items(): FormArray {
    return this.purchaseForm.controls.items as FormArray;
  }

  /*
    ============================================================
    CARGAR COMPRAS
    ============================================================
    */

  loadPurchases(): void {
    this.loading.set(true);

    this.errorMessage.set('');

    this.purchaseService.getPurchases(this.statusFilter() || undefined).subscribe({
      next: (response) => {
        this.purchases.set(response.purchases);

        this.loading.set(false);
      },

      error: (error) => {
        console.error('Error cargando compras:', error);

        this.errorMessage.set('No fue posible cargar las compras.');

        this.loading.set(false);
      },
    });
  }

  /*
    ============================================================
    CARGAR PRODUCTOS Y PROVEEDORES
    ============================================================
    */

  private loadSupportData(): void {
    /*
        PRODUCTOS ACTIVOS
        */

    this.productService.getProducts().subscribe({
      next: (response) => {
        this.products.set(response.products.filter((product) => product.active));
      },

      error: (error) => {
        console.error('Error cargando productos:', error);
      },
    });

    /*
        PROVEEDORES ACTIVOS
        */

    this.supplierService.getSuppliers().subscribe({
      next: (response) => {
        this.suppliers.set(response.suppliers.filter((supplier) => supplier.active));
      },

      error: (error) => {
        console.error('Error cargando proveedores:', error);
      },
    });
  }

  /*
    ============================================================
    ABRIR NUEVA COMPRA
    ============================================================
    */

  openCreate(): void {
    this.clearMessages();

    this.purchaseForm.reset({
      supplier: '',

      invoiceNumber: '',

      purchaseDate: this.today(),

      taxes: 0,

      discount: 0,

      paymentMethod: 'CASH',

      paymentStatus: 'PAID',

      notes: '',
    });

    /*
        Reiniciar los signals de cálculo.
        */

    this.taxesValue.set(0);

    this.discountValue.set(0);

    this.subtotal.set(0);

    /*
        Eliminar productos anteriores.
        */

    this.items.clear();

    /*
        Toda compra inicia con
        al menos una fila de producto.
        */

    this.addItem();

    this.formVisible.set(true);
  }

  /*
    ============================================================
    CERRAR FORMULARIO
    ============================================================
    */

  closeForm(): void {
    this.formVisible.set(false);
  }

  openSupplierForm():
    void {

    this.supplierForm.reset({

        name:
            '',

        businessName:
            '',

        identification:
            '',

        phone:
            '',

        email:
            '',

        address:
            ''
    });


    this.supplierFormVisible.set(
        true
    );
}


closeSupplierForm():
    void {

    this.supplierFormVisible.set(
        false
    );
}

saveSupplier():
    void {

    if (
        this.supplierForm.invalid
    ) {

        this.supplierForm
            .markAllAsTouched();

        return;
    }


    const value =
        this.supplierForm
            .getRawValue();


    const payload:
        SupplierPayload = {

        name:
            value.name ?? '',

        businessName:
            value.businessName ?? '',

        identification:
            value.identification ?? '',

        phone:
            value.phone ?? '',

        email:
            value.email ?? '',

        address:
            value.address ?? ''
    };


    this.savingSupplier.set(
        true
    );


    this.supplierService
        .createSupplier(
            payload
        )
        .subscribe({

            next: response => {

                this.savingSupplier.set(
                    false
                );


                const newSupplier =
                    response.supplier;


                this.suppliers.update(
                    current => [
                        ...current,
                        newSupplier
                    ]
                );


                this.purchaseForm
                    .controls
                    .supplier
                    .setValue(
                        newSupplier._id
                    );


                this.closeSupplierForm();


                this.successMessage.set(
                    'Proveedor creado y seleccionado correctamente.'
                );
            },


            error: error => {

                console.error(
                    'Error creando proveedor:',
                    error
                );


                this.savingSupplier.set(
                    false
                );


                this.errorMessage.set(

                    error.error
                        ?.message ||

                    'No fue posible crear el proveedor.'
                );
            }
        });
}

  

  /*
    ============================================================
    AGREGAR PRODUCTO A LA COMPRA
    ============================================================
    */

  addItem(): void {
    const row = this.fb.group({
      product: ['', Validators.required],

      quantity: [1, [Validators.required, Validators.min(0.001)]],

      unitCost: [0, [Validators.required, Validators.min(0)]],
    });

    /*
        Cada vez que cambia cantidad
        o costo, recalcular subtotal.
        */

    row.valueChanges.subscribe(() => {
      this.recalculate();
    });

    this.items.push(row);

    this.recalculate();
  }

  /*
    ============================================================
    ELIMINAR PRODUCTO DE LA COMPRA
    ============================================================
    */

  removeItem(index: number): void {
    /*
        No permitimos que la compra
        quede sin ningún producto.
        */

    if (this.items.length <= 1) {
      return;
    }

    this.items.removeAt(index);

    this.recalculate();
  }

  /*
    ============================================================
    RECALCULAR SUBTOTAL GENERAL
    ============================================================
    */

  recalculate(): void {
    let value = 0;

    this.items.controls.forEach((control) => {
      const quantity = Number(control.get('quantity')?.value || 0);

      const unitCost = Number(control.get('unitCost')?.value || 0);

      value += quantity * unitCost;
    });

    /*
        Redondear a dos decimales.
        */

    const rounded = Math.round((value + Number.EPSILON) * 100) / 100;

    this.subtotal.set(rounded);
  }

  /*
    ============================================================
    SUBTOTAL POR PRODUCTO
    ============================================================
    */

  itemSubtotal(index: number): number {
    const row = this.items.at(index);

    const quantity = Number(row.get('quantity')?.value || 0);

    const unitCost = Number(row.get('unitCost')?.value || 0);

    return Math.round((quantity * unitCost + Number.EPSILON) * 100) / 100;
  }

  /*
    ============================================================
    GUARDAR COMPRA
    ============================================================
    */

  save(): void {
    this.clearMessages();

    if (this.purchaseForm.invalid || this.items.length === 0) {
      this.purchaseForm.markAllAsTouched();

      return;
    }

    const value = this.purchaseForm.getRawValue();

    /*
        Construimos el objeto que
        enviaremos al backend.
        */

    const payload: PurchasePayload = {
      supplier: value.supplier || '',

      invoiceNumber: value.invoiceNumber || '',

      purchaseDate: value.purchaseDate || undefined,

      items: this.items.controls.map((control) => ({
        product: String(control.get('product')?.value ?? ''),

        quantity: Number(control.get('quantity')?.value ?? 0),

        unitCost: Number(control.get('unitCost')?.value ?? 0),
      })),

      taxes: Number(value.taxes || 0),

      discount: Number(value.discount || 0),

      paymentMethod: value.paymentMethod || 'CASH',

      paymentStatus: value.paymentStatus || 'PAID',

      notes: value.notes || '',
    };

    this.saving.set(true);

    this.purchaseService.createPurchase(payload).subscribe({
      next: () => {
        this.saving.set(false);

        this.successMessage.set('Compra registrada correctamente.');

        this.closeForm();

        /*
                    Actualizamos inmediatamente
                    la tabla de compras.
                    */

        this.loadPurchases();
      },

      error: (error) => {
        console.error('Error registrando compra:', error);

        this.saving.set(false);

        this.errorMessage.set(error.error?.message || 'No fue posible registrar la compra.');
      },
    });
  }

  /*
    ============================================================
    ANULAR COMPRA
    ============================================================
    */

  cancelPurchase(purchase: Purchase): void {
    this.clearMessages();

    /*
        Una compra ya anulada no puede
        volver a anularse.
        */

    if (purchase.status === 'CANCELLED') {
      return;
    }

    const reason = window.prompt(`Motivo de anulación de ${purchase.purchaseNumber}:`);

    /*
        Usuario presionó Cancelar.
        */

    if (reason === null) {
      return;
    }

    /*
        El motivo es obligatorio.
        */

    if (!reason.trim()) {
      this.errorMessage.set('Debes indicar el motivo de la anulación.');

      return;
    }

    const confirmed = window.confirm(
      'La anulación revertirá el inventario generado por esta compra. ¿Deseas continuar?',
    );

    if (!confirmed) {
      return;
    }

    this.purchaseService.cancelPurchase(purchase._id, reason.trim()).subscribe({
      next: () => {
        this.successMessage.set('Compra anulada correctamente.');

        this.loadPurchases();
      },

      error: (error) => {
        console.error('Error anulando compra:', error);

        this.errorMessage.set(error.error?.message || 'No fue posible anular la compra.');
      },
    });
  }

  /*
    ============================================================
    BUSCADOR
    ============================================================
    */

  updateSearch(event: Event): void {
    const target = event.target;

    if (!(target instanceof HTMLInputElement)) {
      return;
    }

    this.search.set(target.value);
  }

  /*
    ============================================================
    FILTRO POR ESTADO
    ============================================================
    */

  updateStatusFilter(event: Event): void {
    const target = event.target;

    if (!(target instanceof HTMLSelectElement)) {
      return;
    }

    this.statusFilter.set(target.value);

    this.loadPurchases();
  }

  /*
    ============================================================
    NOMBRE DEL PROVEEDOR
    ============================================================
    */

  supplierName(purchase: Purchase): string {
    return purchase.supplier?.businessName || purchase.supplier?.name || 'Sin proveedor';
  }

  /*
    ============================================================
    FECHA ACTUAL LOCAL
    ============================================================
    */

  private today(): string {
    const now = new Date();

    const year = now.getFullYear();

    const month = String(now.getMonth() + 1).padStart(2, '0');

    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  /*
    ============================================================
    LIMPIAR MENSAJES
    ============================================================
    */

  private clearMessages(): void {
    this.errorMessage.set('');

    this.successMessage.set('');
  }
}
