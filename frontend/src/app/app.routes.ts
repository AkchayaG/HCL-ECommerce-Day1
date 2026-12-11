import { Routes } from '@angular/router';

import { HomeComponent } from './pages/home/home.component';
import { ProductsComponent } from './pages/products/products.component';
import { AboutComponent } from './pages/about/about.component';

import {
  adminGuard,
  customerGuard
} from './auth/auth.guard';

export const routes: Routes = [

  {
    path: '',
    component: HomeComponent,
    pathMatch: 'full'
  },

  {
    path: 'products',
    component: ProductsComponent
  },

  {
    path: 'about',
    component: AboutComponent
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./auth/auth.component')
        .then(m => m.AuthComponent)
  },

  {
    path: 'register',
    data: { register: true },
    loadComponent: () =>
      import('./auth/auth.component')
        .then(m => m.AuthComponent)
  },

  {
    path: 'admin',

    canActivate: [adminGuard],

    canActivateChild: [adminGuard],

    loadComponent: () =>
      import('./auth/portal.component')
        .then(m => m.PortalComponent),

    children: [

      {
        path: 'dashboard',
        loadComponent: () =>
          import('./admin/dashboard.component')
            .then(m => m.DashboardComponent)
      },

      {
        path: 'products',
        loadComponent: () =>
          import('./pages/manage-products/manage-products.component')
            .then(m => m.ManageProductsComponent)
      },

      {
        path: 'categories',
        loadComponent: () =>
          import('./pages/manage-categories/manage-categories.component')
            .then(m => m.ManageCategoriesComponent)
      }

    ]
  },

  {
    path: 'customer',

    canActivate: [customerGuard],

    canActivateChild: [customerGuard],

    loadComponent: () =>
      import('./auth/portal.component')
        .then(m => m.PortalComponent),

    children: [

      {
        path: 'products',
        loadComponent: () =>
          import('./shopping/shopping.component')
            .then(m => m.ShoppingComponent)
      },

      {
        path: 'checkout',
        loadComponent: () =>
          import('./orders/checkout.component')
            .then(m => m.CheckoutComponent)
      }

    ]
  },

  {
    path: 'manage-products',
    redirectTo: 'admin/products',
    pathMatch: 'full'
  },

  {
    path: 'manage-categories',
    redirectTo: 'admin/categories',
    pathMatch: 'full'
  },

  {
    path: '**',
    redirectTo: ''
  }

];