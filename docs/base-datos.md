Category
- _id
- name
- description
- active
- createdAt
- updatedAt

Product
- _id
- code
- name
- description
- category
- unit
- purchasePrice
- salePrice
- minimumStock
- imageUrl
- publicVisible
- active
- createdAt
- updatedAt

Category 1 ───────── N Product

## InventoryMovement

Representa cada entrada o salida de inventario.

Campos:

- product
- type
- quantity
- unit
- stockBefore
- stockAfter
- notes
- createdBy
- createdAt
- updatedAt

Tipos de movimiento:

- PURCHASE
- SALE
- WASTE
- ADJUSTMENT_IN
- ADJUSTMENT_OUT
- RETURN

Product
   │
   │ 1
   │
   │ N
   ▼
InventoryMovement

User
   │
   │ 1
   │
   │ N
   ▼
InventoryMovement


## Supplier

Representa los proveedores de Porto Steak.

Campos principales:

- name
- businessName
- identificationType
- identification
- contactName
- phone
- email
- address
- notes
- active


## Purchase

Representa las compras realizadas a proveedores.

Campos principales:

- purchaseNumber
- supplier
- invoiceNumber
- purchaseDate
- items
- subtotal
- taxes
- additionalCosts
- discount
- total
- paymentMethod
- paymentStatus
- status
- createdBy


## Relación

Supplier 1 ─────── N Purchase

Purchase 1 ─────── N PurchaseItem

Product 1 ─────── N PurchaseItem

Purchase 1 ─────── N InventoryMovement

## Sale

Representa las ventas realizadas por Porto Steak.

Campos principales:

- saleNumber
- customer
- saleDate
- items
- subtotal
- taxes
- discount
- total
- paymentMethod
- paymentStatus
- notes
- status
- createdBy
- cancelledAt
- cancelledBy
- cancellationReason

### Relación

Product 1 ───── N SaleItem

User 1 ───── N Sale

Sale 1 ───── N InventoryMovement


## Promotion

Representa las promociones comerciales de Porto Steak.

Tipos:

- PERCENTAGE
- FIXED_PRICE
- COMBO

Campos principales:

- code
- title
- description
- type
- product
- basePrice
- discountPercentage
- promotionalPrice
- items
- startDate
- endDate
- imageUrl
- publicVisible
- active
- createdBy

Relaciones:

Product 1 ───── N Promotion

Promotion COMBO
    │
    └──── N Product

User 1 ───── N Promotion