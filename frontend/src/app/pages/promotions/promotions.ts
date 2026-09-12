import { ChangeDetectorRef, Component, OnInit } from '@angular/core';

import { CurrencyPipe, DatePipe } from '@angular/common';

import { PromotionService } from '../../core/services/promotion';

import { WhatsappService } from '../../core/services/whatsapp';

import { Promotion,
    PromotionItem } from '../../core/models/promotion.model';

@Component({
  selector: 'app-promotions',

  imports: [CurrencyPipe, DatePipe],

  templateUrl: './promotions.html',

  styleUrl: './promotions.css',
})
export class Promotions implements OnInit {
  promotions: Promotion[] = [];

  loading = true;

  error = false;

  constructor(
    private promotionService: PromotionService,

    private whatsappService: WhatsappService,

    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadPromotions();
  }

  private loadPromotions(): void {
    this.promotionService.getPublicPromotions().subscribe({
      next: (response) => {
        this.promotions = response.promotions;

        this.loading = false;

        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Error cargando promociones:', error);

        this.error = true;

        this.loading = false;

        this.cdr.markForCheck();
      },
    });
  }

  whatsapp(promotion: Promotion): string {
    return this.whatsappService.promotion(promotion);
  }

  image(promotion: Promotion): string {
    return (
      promotion.imageUrl ||
      (typeof promotion.product === 'object' && promotion.product
        ? promotion.product.imageUrl
        : '') ||
      '/images/products/product-placeholder.jpg'
    );
  }

  typeLabel(promotion: Promotion): string {
    switch (promotion.type) {
      case 'PERCENTAGE':
        return 'DESCUENTO';

      case 'FIXED_PRICE':
        return 'PRECIO ESPECIAL';

      case 'COMBO':
        return 'COMBO PORTO';

      default:
        return 'PROMOCIÓN';
    }
  }

  comboProductName(
    item:
        PromotionItem
): string {

    if (
        typeof item.product ===
        'object' &&
        item.product
    ) {

        return (
            item.product.name
        );
    }


    return 'Producto';
}
}
