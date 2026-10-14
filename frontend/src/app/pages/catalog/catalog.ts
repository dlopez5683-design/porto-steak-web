import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import {
  CurrencyPipe
} from '@angular/common';

import {
  ProductService
} from '../../core/services/product';

import {
  Product
} from '../../core/models/product.model';

import {
  WhatsappService
} from '../../core/services/whatsapp';


@Component({
  selector: 'app-catalog',

  imports: [
    CurrencyPipe
  ],

  templateUrl: './catalog.html',

  styleUrl: './catalog.css',
})
export class Catalog implements OnInit {

  products:
    Product[] = [];

  loading =
    true;

  error =
    false;


  constructor(
    private productService:
      ProductService,

    private whatsappService:
      WhatsappService,

    private cdr:
      ChangeDetectorRef
  ) {}


  ngOnInit():
    void {

    this.productService
      .getPublicProducts()
      .subscribe({

        next:
          response => {

            this.products =
              response.products;


            this.loading =
              false;


            this.cdr
              .markForCheck();
          },


        error:
          error => {

            console.error(
              'Error cargando catálogo:',
              error
            );


            this.error =
              true;


            this.loading =
              false;


            this.cdr
              .markForCheck();
          }
      });
  }


  /*
  ============================================================
  IMAGEN DEL PRODUCTO
  ============================================================

  Admite:
  - imágenes normales
  - enlaces públicos de Google Drive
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

  Convierte automáticamente:

  https://drive.google.com/file/d/ID/view?usp=drive_link

  en:

  https://drive.google.com/thumbnail?id=ID&sz=w1200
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


  /*
  ============================================================
  WHATSAPP
  ============================================================
  */

  whatsapp(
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
}