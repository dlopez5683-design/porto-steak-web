import { ChangeDetectorRef, Component, OnInit } from '@angular/core';

import { CurrencyPipe } from '@angular/common';

import { RouterLink } from '@angular/router';

import { ProductService } from '../../core/services/product';

import { PromotionService } from '../../core/services/promotion';

import { Product } from '../../core/models/product.model';

import { Promotion } from '../../core/models/promotion.model';

import { WhatsappService } from '../../core/services/whatsapp';

@Component({
  selector: 'app-home',

  imports: [RouterLink, CurrencyPipe],

  templateUrl: './home.html',

  styleUrl: './home.css',
})
export class Home implements OnInit {
  featuredProducts: Product[] = [];

  featuredPromotions: Promotion[] = [];

  loadingProducts = true;

  loadingPromotions = true;

  productError = false;

  promotionError = false;

  constructor(
    private productService: ProductService,

    private promotionService: PromotionService,

    private cdr: ChangeDetectorRef,

    private whatsappService: WhatsappService,
  ) {}

  ngOnInit(): void {
    this.loadProducts();

    this.loadPromotions();
  }

  private loadProducts(): void {
    this.productService.getPublicProducts().subscribe({
      next: (response) => {
        this.featuredProducts = response.products.slice(0, 4);

        this.loadingProducts = false;

        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Error cargando productos:', error);

        this.productError = true;

        this.loadingProducts = false;

        this.cdr.markForCheck();
      },
    });
  }

  private loadPromotions(): void {
    this.promotionService.getPublicPromotions().subscribe({
      next: (response) => {
        this.featuredPromotions = response.promotions.slice(0, 3);

        this.loadingPromotions = false;

        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Error cargando promociones:', error);

        this.promotionError = true;

        this.loadingPromotions = false;

        this.cdr.markForCheck();
      },
    });
  }

  productImage(product: Product): string {
    return product.imageUrl || '/images/products/product-placeholder.jpg';
  }

  promotionImage(promotion: Promotion): string {
    return (
    promotion.imageUrl ||

    (
        typeof promotion.product === 'object' &&
        promotion.product

            ? promotion.product.imageUrl

            : ''
    ) ||

    '/images/brand/logo-porto-steak.png'
);
  }
  generalWhatsapp(): string {
    return this.whatsappService.general();
  }

  productWhatsapp(product: Product): string {
    return this.whatsappService.product(product);
  }

  promotionWhatsapp(promotion: Promotion): string {
    return this.whatsappService.promotion(promotion);
  }
}
