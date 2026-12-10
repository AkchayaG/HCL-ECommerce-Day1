import { Routes } from '@angular/router';

import { HomeComponent } from './pages/home/home.component';

import { ProductsComponent } from './pages/products/products.component';

import { AboutComponent } from './pages/about/about.component';

import { ManageProductsComponent } from './pages/manage-products/manage-products.component';

import { ManageCategoriesComponent } from './pages/manage-categories/manage-categories.component';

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
    path: 'manage-products',
    component: ManageProductsComponent
  },

  {
    path: 'manage-categories',
    component: ManageCategoriesComponent
  },

  {
    path: 'about',
    component: AboutComponent
  },

  {
    path: '**',
    redirectTo: ''
  }
];