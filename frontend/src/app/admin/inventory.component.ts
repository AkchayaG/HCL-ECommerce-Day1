import {
  Component,
  inject,
  signal,
  computed,
  ChangeDetectionStrategy
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import {
  CurrencyPipe,
  DatePipe
} from '@angular/common';

import { AdminService } from './admin.service';

@Component({

  selector: 'app-inventory',

  standalone: true,

  imports: [
    FormsModule,
    CurrencyPipe,
    DatePipe
  ],

  changeDetection: ChangeDetectionStrategy.OnPush,

  template: `

    <section class="panel management">

      <h1>Inventory Management</h1>

      <h2>Adjust Product Stock</h2>

      <form (ngSubmit)="adjustStock()">

        <label>Select Product</label>

        <select name="product"
                [(ngModel)]="productId">

          <option [ngValue]="0">
            Select Product
          </option>

          @for (p of admin.products(); track p.id) {

            <option [ngValue]="p.id">
              {{ p.name }} - Stock: {{ p.stock }}
            </option>

          }

        </select>

        <label>Quantity Adjustment</label>

        <input type="number"
               name="quantity"
               [(ngModel)]="quantity"
               placeholder="Example: 5 or -5">

        <p>
          Positive number to add stock.
          Negative number to remove stock.
        </p>

        <label>Reason</label>

        <input name="reason"
               [(ngModel)]="reason"
               maxlength="200"
               placeholder="Enter reason">

        <button class="button"
                type="submit"
                [disabled]="admin.busy()">

          {{ admin.busy() ? 'Processing...' : 'Update Stock' }}

        </button>

      </form>

      <p role="status">{{ validationMessage() }}</p>

      <p role="status">{{ admin.message() }}</p>

    </section>

    <section class="panel management">

      <h2>Available Inventory</h2>

      <label>Filter by Stock Status</label>

      <select [ngModel]="filter()"
              (ngModelChange)="filter.set($event)">

        <option value="All">All Products</option>

        <option value="In Stock">In Stock</option>

        <option value="Low Stock">Low Stock</option>

        <option value="Out of Stock">Out of Stock</option>

      </select>

      <p>
        {{ filteredProducts().length }} products found
      </p>

      <div class="table-scroll">

        <table>

          <thead>

            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
            </tr>

          </thead>

          <tbody>

            @for (p of filteredProducts(); track p.id) {

              <tr>

                <td>{{ p.name }}</td>

                <td>{{ p.categoryName }}</td>

                <td>{{ p.price | currency:'INR' }}</td>

                <td>{{ p.stock }}</td>

                <td>

                  <span
                    [class.low]="p.stock > 0 && p.stock <= 5"
                    [class.out]="p.stock === 0"
                    [class.available]="p.stock > 5">

                    {{ p.status }}

                  </span>

                </td>

              </tr>

            } @empty {

              <tr>
                <td colspan="5">No products found.</td>
              </tr>

            }

          </tbody>

        </table>

      </div>

    </section>

    <section class="panel management">

      <h2>Stock Adjustment History</h2>

      <div class="table-scroll">

        <table>

          <thead>

            <tr>
              <th>Product</th>
              <th>Previous Stock</th>
              <th>Changed</th>
              <th>Current Stock</th>
              <th>Reason</th>
              <th>Date</th>
            </tr>

          </thead>

          <tbody>

            @for (h of admin.history(); track h.id) {

              <tr>

                <td>{{ h.productName }}</td>

                <td>{{ h.previousStock }}</td>

                <td>{{ h.quantityChanged }}</td>

                <td>{{ h.currentStock }}</td>

                <td>{{ h.reason }}</td>

                <td>{{ h.updatedAt | date:'short' }}</td>

              </tr>

            } @empty {

              <tr>
                <td colspan="6">
                  No stock adjustments available.
                </td>
              </tr>

            }

          </tbody>

        </table>

      </div>

    </section>

  `,

  styles: [`

    .low {
      color: #a16207;
      font-weight: bold;
    }

    .out {
      color: #b91c1c;
      font-weight: bold;
    }

    .available {
      color: #15803d;
      font-weight: bold;
    }

    section {
      margin-bottom: 20px;
    }

  `]
})

export class InventoryComponent {

  admin = inject(AdminService);

  productId = 0;

  quantity: number | null = null;

  reason = '';

  validationMessage = signal('');

  filter = signal('All');

  filteredProducts = computed(() => {

    if (this.filter() === 'All') {

      return this.admin.products();

    }

    return this.admin.products().filter(
      p => p.status === this.filter()
    );

  });

  adjustStock(): void {

    const product = this.admin.products().find(
      p => p.id === this.productId
    );

    if (
      !product ||
      this.quantity === null ||
      !Number.isInteger(this.quantity) ||
      this.quantity === 0 ||
      Math.abs(this.quantity) > 1000000 ||
      !this.reason.trim()
    ) {

      this.validationMessage.set(
        'Select product and enter valid quantity and reason'
      );

      return;
    }

    if (product.stock + this.quantity < 0) {

      this.validationMessage.set(
        'Insufficient stock'
      );

      return;
    }

    if (product.stock + this.quantity > 2147483647) {

      this.validationMessage.set(
        'Stock limit exceeded'
      );

      return;
    }

    this.validationMessage.set('');

    this.admin.adjustStock(
      this.productId,
      this.quantity,
      this.reason
    );
  }
}