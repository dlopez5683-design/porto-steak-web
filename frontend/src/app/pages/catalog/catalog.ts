import { ChangeDetectorRef, Component, OnInit } from '@angular/core';

import { CurrencyPipe } from '@angular/common';

import { ProductService } from '../../core/services/product';

import { Product } from '../../core/models/product.model';

import {
    WhatsappService
} from '../../core/services/whatsapp';

@Component({
  selector: 'app-catalog',

  imports: [CurrencyPipe],

  templateUrl: './catalog.html',

  styleUrl: './catalog.css',
})
export class Catalog implements OnInit {
  products: Product[] = [];

  loading = true;

  error = false;

  constructor(
    private productService: ProductService,

    private whatsappService: WhatsappService,

    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.productService.getPublicProducts().subscribe({
      next: (response) => {
        this.products = response.products;

        this.loading = false;

        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Error cargando catálogo:', error);

        this.error = true;

        this.loading = false;

        this.cdr.markForCheck();
      },
    });
  }

  image(product: Product): string {
    return product.imageUrl || '/images/products/product-placeholder.jpg';
  }

  whatsapp(
    product: Product
): string {

    return this.whatsappService
        .product(
            product
        );
}
}
