import { Routes } from '@angular/router';

import { PublicLayout } from './layouts/public-layout/public-layout';

import { AdminLayout } from './layouts/admin-layout/admin-layout';

import { Home } from './pages/home/home';

import { Catalog } from './pages/catalog/catalog';

import { Promotions } from './pages/promotions/promotions';

import { Login } from './pages/login/login';

import { Dashboard } from './pages/admin/dashboard/dashboard';

import { Products } from './pages/admin/products/products';

import { Categories } from './pages/admin/categories/categories';

import { Inventory } from './pages/admin/inventory/inventory';

import { Purchases } from './pages/admin/purchases/purchases';

import { Sales } from './pages/admin/sales/sales';

import { authGuard } from './core/guards/auth.guard';

import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',

    component: PublicLayout,

    children: [
      {
        path: '',
        component: Home,
      },

      {
        path: 'productos',
        component: Catalog,
      },

      {
        path: 'promociones',
        component: Promotions,
      },
    ],
  },

  {
    path: 'login',
    component: Login,
  },

  {
    path: 'admin',

    component: AdminLayout,

    canActivate: [authGuard, adminGuard],

    children: [
      {
        path: '',

        redirectTo: 'dashboard',

        pathMatch: 'full',
      },

      {
        path: 'dashboard',

        component: Dashboard,
      },

      {
        path: 'productos',

        component: Products,
      },

      {
        path: 'categorias',

        component: Categories,
      },

      {
        path: 'inventario',

        component: Inventory,
      },

      {
        path: 'compras',

        component: Purchases,
      },

      {
        path: 'ventas',

        component: Sales,
      },

      {
    path: 'promociones',

    loadComponent: () =>
        import(
            './pages/admin/promotions/promotions'
        )
        .then(
            m => m.Promotions
        )
},
    ],
  },

  {
    path: '**',
    redirectTo: '',
  },
];
