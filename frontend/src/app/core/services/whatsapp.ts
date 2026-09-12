import {
    Injectable
} from '@angular/core';

import {
    environment
} from '../../../environments/environment';

import {
    Product
} from '../models/product.model';

import {
    Promotion
} from '../models/promotion.model';


@Injectable({
    providedIn: 'root'
})
export class WhatsappService {

    private readonly number =
        environment.whatsappNumber;


    private createUrl(
        message: string
    ): string {

        return (
            `https://wa.me/${this.number}` +
            `?text=${encodeURIComponent(message)}`
        );
    }


    general(): string {

        const message =
            `Hola Porto Steak. ` +
            `Deseo información sobre sus productos, ` +
            `precios y disponibilidad.`;

        return this.createUrl(
            message
        );
    }


    product(
        product: Product
    ): string {

        const price =
            Number(
                product.salePrice
            ).toFixed(2);


        const message =
            `Hola Porto Steak. ` +
            `Estoy interesado en el producto ` +
            `"${product.name}", ` +
            `con precio de $${price}/${product.unit}. ` +
            `¿Me pueden confirmar disponibilidad?`;


        return this.createUrl(
            message
        );
    }


    promotion(
        promotion: Promotion
    ): string {

        const price =
            Number(
                promotion.promotionalPrice
            ).toFixed(2);


        const message =
            `Hola Porto Steak. ` +
            `Estoy interesado en la promoción ` +
            `"${promotion.title}", ` +
            `con precio promocional de $${price}. ` +
            `¿Me pueden confirmar disponibilidad?`;


        return this.createUrl(
            message
        );
    }
}