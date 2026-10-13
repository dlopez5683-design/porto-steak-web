import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import {
  CurrencyPipe,
  DatePipe
} from '@angular/common';

import {
  PromotionService
} from '../../core/services/promotion';

import {
  WhatsappService
} from '../../core/services/whatsapp';

import {
  Promotion,
  PromotionItem
} from '../../core/models/promotion.model';


@Component({
  selector: 'app-promotions',

  imports: [
    CurrencyPipe,
    DatePipe
  ],

  templateUrl: './promotions.html',

  styleUrl: './promotions.css',
})
export class Promotions implements OnInit {

  promotions:
    Promotion[] = [];

  loading =
    true;

  error =
    false;


  constructor(
    private promotionService:
      PromotionService,

    private whatsappService:
      WhatsappService,

    private cdr:
      ChangeDetectorRef,
  ) {}


  ngOnInit():
    void {

    this.loadPromotions();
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

            this.promotions =
              response.promotions;


            this.loading =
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
  WHATSAPP
  ============================================================
  */

  whatsapp(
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


  /*
  ============================================================
  IMAGEN DE PROMOCIÓN
  ============================================================

  Prioridad:

  1. Imagen propia de la promoción.
  2. Imagen del producto relacionado.
  3. Placeholder local.

  También transforma automáticamente enlaces
  compartidos de Google Drive.
  */

  image(
    promotion:
      Promotion
  ): string {

    /*
    ----------------------------------------------------------
    Imagen propia de la promoción
    ----------------------------------------------------------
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
    ----------------------------------------------------------
    Imagen del producto asociado
    ----------------------------------------------------------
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
    ----------------------------------------------------------
    Sin imagen
    ----------------------------------------------------------
    */

    return (
      '/images/products/product-placeholder.jpg'
    );
  }


  /*
  ============================================================
  NORMALIZAR URL DE IMAGEN
  ============================================================

  Convierte automáticamente:

  https://drive.google.com/file/d/ID/view?usp=drive_link

  a:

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

      /*
      Si no es una URL válida,
      devolvemos placeholder.
      */

      return (
        '/images/products/product-placeholder.jpg'
      );
    }


    /*
    ----------------------------------------------------------
    URL NORMAL
    ----------------------------------------------------------

    Por ejemplo:
    https://sitio.com/foto.jpg
    */

    return cleanUrl;
  }


  /*
  ============================================================
  TIPO DE PROMOCIÓN
  ============================================================
  */

  typeLabel(
    promotion:
      Promotion
  ): string {

    switch (
      promotion.type
    ) {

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


  /*
  ============================================================
  NOMBRE DEL PRODUCTO DEL COMBO
  ============================================================
  */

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