import { Component, inject } from '@angular/core';

import {
  RouterLink,
  RouterOutlet
} from '@angular/router';

import { AuthService } from './auth.service';

@Component({

  selector: 'app-portal',

  standalone: true,

  imports: [
    RouterLink,
    RouterOutlet
  ],

  template: `

    <section class="panel management">

      <h1>{{ auth.getRole() }} Dashboard</h1>

      <h2>Welcome, {{ auth.getName() }}!</h2>

      <p>You have logged in successfully.</p>

      @if (auth.getRole() === 'Admin') {

        <a class="button" routerLink="/admin/dashboard">
          Admin Dashboard
        </a>

        <a class="button" routerLink="/admin/products">
          Manage Products
        </a>

        <a class="button" routerLink="/admin/categories">
          Manage Categories
        </a>

      } @else {

        <a class="button" routerLink="/customer/products">
          Browse Products
        </a>

        <a class="button" routerLink="/customer/checkout">
          My Orders
        </a>

      }

      <button class="button" (click)="auth.logout()">
        Logout
      </button>

    </section>

    <router-outlet></router-outlet>

  `
})

export class PortalComponent {

  auth = inject(AuthService);

}