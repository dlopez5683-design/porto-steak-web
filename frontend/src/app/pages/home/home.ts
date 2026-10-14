import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import {
  CurrencyPipe
} from '@angular/common';

import {
  RouterLink
} from '@angular/router';

import {
  ProductService
} from '../../core/services/product';

import {
  PromotionService
} from '../../core/services/promotion';

import {
  Product
} from '../../core/models/product.model';

import {
  Promotion
} from '../../core/models/promotion.model';

import {
  WhatsappService
} from '../../core/services/whatsapp';


@Component({
  selector: 'app-home',

  imports: [
    RouterLink,
    CurrencyPipe
  ],

  templateUrl: './home.html',

  styleUrl: './home.css',
})
export class Home implements OnInit {

  featuredProducts:
    Product[] = [];

  featuredPromotions:
    Promotion[] = [];

  loadingProducts =
    true;

  loadingPromotions =
    true;

  productError =
    false;

  promotionError =
    false;


  constructor(
    private productService:
      ProductService,

    private promotionService:
      PromotionService,

    private cdr:
      ChangeDetectorRef,

    private whatsappService:
      WhatsappService,
  ) {}


  ngOnInit():
    void {

    this.loadProducts();

    this.loadPromotions();
  }


  /*
  ============================================================
  CARGAR PRODUCTOS
  ============================================================
  */

  private loadProducts():
    void {

    this.productService
      .getPublicProducts()
      .subscribe({

        next:
          response => {

            this.featuredProducts =
              response.products
                .slice(
                  0,
                  4
                );


            this.loadingProducts =
              false;


            this.cdr
              .markForCheck();
          },


        error:
          error => {

            console.error(
              'Error cargando productos:',
              error
            );


            this.productError =
              true;


            this.loadingProducts =
              false;


            this.cdr
              .markForCheck();
          }
      });
  }


  /*
  ============================================================
  CARGAR PROMOCIONES
  ============================================================
  */

  private loadPromotions():
    void {

    this.promotionService
      .getPublicPromotions()
      .subscribe({

        next:
          response => {

            this.featuredPromotions =
              response.promotions
                .slice(
                  0,
                  3
                );


            this.loadingPromotions =
              false;


            this.cdr
              .markForCheck();
          },


        error:
          error => {

            console.error(
              'Error cargando promociones:',
              error
            );


            this.promotionError =
              true;


            this.loadingPromotions =
              false;


            this.cdr
              .markForCheck();
          }
      });
  }


  /*
  ============================================================
  IMAGEN DE PRODUCTO
  ============================================================

  También admite enlaces públicos de Google Drive.
  */

  productImage(
    product:
      Product
  ): string {

    const imageUrl =
      product.imageUrl?.trim();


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
  IMAGEN DE PROMOCIÓN
  ============================================================

  Prioridad:

  1. Imagen propia de la promoción
  2. Imagen del producto asociado
  3. Logo Porto Steak
  */

  promotionImage(
    promotion:
      Promotion
  ): string {

    /*
    Imagen directamente asignada
    a la promoción.
    */

    const promotionImageUrl =
      promotion.imageUrl
        ?.trim();


    if (
      promotionImageUrl
    ) {

      return (
        this.normalizeImageUrl(
          promotionImageUrl
        )
      );
    }


    /*
    Si no existe imagen propia,
    utilizar imagen del producto.
    */

    if (
      typeof promotion.product ===
        'object' &&

      promotion.product &&

      promotion.product.imageUrl
    ) {

      return (
        this.normalizeImageUrl(
          promotion.product.imageUrl
        )
      );
    }


    /*
    Último recurso.
    */

    return (
      '/images/brand/logo-porto-steak.png'
    );
  }


  /*
  ============================================================
  NORMALIZAR URL DE IMAGEN
  ============================================================

  Convierte enlaces compartidos de Google Drive en una
  dirección que puede utilizarse dentro de <img>.

  Admite, entre otros:

  https://drive.google.com/file/d/ID/view?usp=drive_link

  https://drive.google.com/open?id=ID

  https://drive.google.com/uc?id=ID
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
    FORMATO:

    drive.google.com/file/d/ID/view
    ----------------------------------------------------------
    */

    const fileMatch =
      cleanUrl.match(
        /drive\.google\.com\/file\/d\/([^/?#]+)/
      );


    if (
      fileMatch?.[1]
    ) {

      const fileId =
        fileMatch[1];


      return (
        `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`
      );
    }


    /*
    ----------------------------------------------------------
    FORMATOS:

    drive.google.com/open?id=ID
    drive.google.com/uc?id=ID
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

      /*
      Si no puede interpretarse como URL,
      devolvemos el texto recibido.
      */
    }


    /*
    ----------------------------------------------------------
    URL normal:
    jpg, png, webp, etc.
    ----------------------------------------------------------
    */

    return cleanUrl;
  }


  /*
  ============================================================
  WHATSAPP
  ============================================================
  */

  generalWhatsapp():
    string {

    return (
      this.whatsappService
        .general()
    );
  }


  productWhatsapp(
    product:
      Product
  ): string {

    return (
      this.whatsappService
        .product(
          product
        )
    );
  }


  promotionWhatsapp(
    promotion:
      Promotion
  ): string {

    return (
      this.whatsappService
        .promotion(
          promotion
        )
    );
  }
}