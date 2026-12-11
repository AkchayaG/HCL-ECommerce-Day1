import { Component } from '@angular/core';

import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import {
  RequestStatusComponent
} from './core/request-status.component';

@Component({

  selector: 'app-root',

  standalone: true,

  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    RequestStatusComponent
  ],

  template: `

    <header class="topbar">

      <div class="nav-shell">

        <a class="brand" routerLink="/">
          <span class="brand-mark">S</span>
          ShopBase
        </a>

        <nav aria-label="Main navigation">

          <a routerLink="/"
             routerLinkActive="active"
             [routerLinkActiveOptions]="{exact:true}">
            Home
          </a>

          <a routerLink="/products"
             routerLinkActive="active">
            Products
          </a>

          <a routerLink="/about"
             routerLinkActive="active">
            About
          </a>

          <a routerLink="/manage-products"
             routerLinkActive="active">
            Manage Products
          </a>

          <a routerLink="/manage-categories"
             routerLinkActive="active">
            Categories
          </a>

          <a routerLink="/login"
             routerLinkActive="active">
            Login
          </a>

          <a routerLink="/register"
             routerLinkActive="active">
            Register
          </a>

        </nav>

        <span class="revision">DAY 01 / HCL</span>

      </div>

    </header>

    <main class="shell">

      <app-request-status></app-request-status>

      <router-outlet />

    </main>

    <footer class="shell footer">

      ShopBase · .NET Full Stack Revision · 06 December 2026

    </footer>

  `
})

export class AppComponent {}