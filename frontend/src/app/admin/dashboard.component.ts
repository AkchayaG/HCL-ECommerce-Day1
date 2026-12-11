import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  effect,
  ChangeDetectionStrategy
} from '@angular/core';

import { CurrencyPipe } from '@angular/common';

import { Title } from '@angular/platform-browser';

import { AdminService } from './admin.service';

import { InventoryComponent } from './inventory.component';

@Component({

  selector: 'app-admin-dashboard',

  standalone: true,

  imports: [
    CurrencyPipe,
    InventoryComponent
  ],

  providers: [AdminService],

  changeDetection: ChangeDetectionStrategy.OnPush,

  template: `

    <section class="panel management">

      <h1>Admin Dashboard</h1>

      <button class="button"
              [disabled]="admin.busy()"
              (click)="admin.load()">

        Refresh Dashboard

      </button>

      @if (admin.busy()) {

        <p>Processing...</p>

      }

      @if (admin.dashboard(); as d) {

        <div class="dashboard-grid">

          <div class="stat-card">

            <h3>Total Products</h3>

            <h1>{{ d.totalProducts }}</h1>

          </div>

          <div class="stat-card">

            <h3>Total Categories</h3>

            <h1>{{ d.totalCategories }}</h1>

          </div>

          <div class="stat-card">

            <h3>Total Customers</h3>

            <h1>{{ d.totalCustomers }}</h1>

          </div>

          <div class="stat-card">

            <h3>Total Orders</h3>

            <h1>{{ d.totalOrders }}</h1>

          </div>

          <div class="stat-card">

            <h3>Placed Orders</h3>

            <h1>{{ d.placedOrders }}</h1>

          </div>

          <div class="stat-card">

            <h3>Cancelled Orders</h3>

            <h1>{{ d.cancelledOrders }}</h1>

          </div>

          <div class="stat-card">

            <h3>Total Stock</h3>

            <h1>{{ d.totalStock }}</h1>

          </div>

          <div class="stat-card">

            <h3>Low Stock Products</h3>

            <h1>{{ admin.lowStock().length }}</h1>

          </div>

          <div class="stat-card">

            <h3>Out of Stock</h3>

            <h1>{{ admin.outOfStock().length }}</h1>

          </div>

          <div class="stat-card">

            <h3>Active Order Value</h3>

            <h1>{{ d.totalSales | currency:'INR' }}</h1>

          </div>

          <div class="stat-card">

            <h3>Inventory Retail Value</h3>

            <h1>
              {{ admin.stockValue() | currency:'INR' }}
            </h1>

          </div>

        </div>

        <h2>Category Summary</h2>

        <div class="table-scroll">

          <table>

            <thead>

              <tr>
                <th>Category</th>
                <th>Total Products</th>
                <th>Total Stock</th>
              </tr>

            </thead>

            <tbody>

              @for (c of d.categorySummary;
                    track c.categoryName) {

                <tr>

                  <td>{{ c.categoryName }}</td>

                  <td>{{ c.productCount }}</td>

                  <td>{{ c.totalStock }}</td>

                </tr>

              } @empty {

                <tr>
                  <td colspan="3">No data available.</td>
                </tr>

              }

            </tbody>

          </table>

        </div>

      }

    </section>

    <app-inventory></app-inventory>

  `,

  styles: [`

    .dashboard-grid {

      display: grid;

      grid-template-columns:
        repeat(auto-fit, minmax(180px, 1fr));

      gap: 16px;

      margin: 20px 0;
    }

    .stat-card {

      border: 1px solid #dce5da;

      background: #f5f9f5;

      border-radius: 12px;

      padding: 18px;

      color: #204b3b;

    }

    .stat-card h3 {

      font-size: 16px;

      margin-bottom: 10px;

    }

    .stat-card h1 {

      font-size: 26px;

      margin: 0;

    }

    section {

      margin-bottom: 20px;

    }

  `]
})

export class DashboardComponent
  implements OnInit, OnDestroy {

  admin = inject(AdminService);

  private title = inject(Title);

  private originalTitle = this.title.getTitle();

  constructor() {

    effect(() => {

      const lowStockCount =
        this.admin.lowStock().length;

      this.title.setTitle(
        `ShopBase Admin | ${lowStockCount} Low Stock`
      );

    });

  }

  ngOnInit(): void {

    this.admin.load();

  }

  ngOnDestroy(): void {

    this.title.setTitle(this.originalTitle);

  }
}