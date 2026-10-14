DashboardService
    │
    ├── Sale
    ├── Purchase
    ├── Product
    ├── InventoryMovement
    └── Promotion
          │
          ▼
   /api/dashboard/summary
          │
          ▼
        Angular
        
El dashboard no utiliza una colección propia. Los indicadores se calculan dinámicamente a partir de los datos operativos almacenados en MongoDB.