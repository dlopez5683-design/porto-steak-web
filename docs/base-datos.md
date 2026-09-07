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