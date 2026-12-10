import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import {
  Observable,
  Subject,
  startWith,
  switchMap,
  catchError,
  of,
  finalize
} from 'rxjs';

import { CatalogService } from '../core/catalog.service';
import { ShoppingService } from './shopping.service';

@Component({
  selector: 'app-shopping',
  standalone: true,
  imports: [
    FormsModule,
    AsyncPipe,
    CurrencyPipe,
    RouterLink
  ],
  providers: [ShoppingService],

  template: `
    <section class="panel management">

      <h1>Explore Products</h1>

      <form (ngSubmit)="applyFilters()">

        <label>Search Product</label>

        <input name="search"
               [(ngModel)]="searchText"
               placeholder="Search products...">

        <label>Category</label>

        <select name="category"
                [(ngModel)]="categoryId">

          <option [ngValue]="0">All Categories</option>

          @for (category of categories$ | async; track category.id) {
            <option [ngValue]="category.id">
              {{ category.name }}
            </option>
          }

        </select>

        <label>Minimum Price</label>

        <input type="number"
               name="minPrice"
               [(ngModel)]="minPrice"
               min="0">

        <label>Maximum Price</label>

        <input type="number"
               name="maxPrice"
               [(ngModel)]="maxPrice"
               min="0">

        <label>Sort By</label>

        <select name="sort" [(ngModel)]="sort">

          <option value="name">Name</option>

          <option value="price-asc">
            Price: Low to High
          </option>

          <option value="price-desc">
            Price: High to Low
          </option>

        </select>

        <button class="button" type="submit">
          Search
        </button>

        <button class="button" type="button"
                (click)="clearFilters()">
          Clear
        </button>

      </form>

    </section>

    <p role="status">{{ message() }}</p>

    @if (results$ | async; as result) {

      <section class="panel management">

        <h2>Available Products</h2>

        <p>{{ result.totalRecords }} products found</p>

        <div class="table-scroll">

          <table>

            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              @for (p of result.items; track p.id) {

                <tr>

                  <td>{{ p.name }}</td>

                  <td>{{ p.categoryName }}</td>

                  <td>{{ p.price | currency:'INR' }}</td>

                  <td>{{ p.stock }}</td>

                  <td>

                    <button class="button"
                            [disabled]="p.stock === 0 || busy()"
                            (click)="add(p.id)">
                      Add to Cart
                    </button>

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

        <button class="button"
                [disabled]="page <= 1"
                (click)="changePage(-1)">
          Previous
        </button>

        <span>
          Page {{ result.totalPages === 0 ? 0 : result.page }}
          of {{ result.totalPages }}
        </span>

        <button class="button"
                [disabled]="page >= result.totalPages"
                (click)="changePage(1)">
          Next
        </button>

      </section>

    }

    <section class="panel management">

      <h1>Shopping Cart</h1>

      @if (cart$ | async; as cart) {

        <div class="table-scroll">

          <table>

            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Total</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              @for (item of cart.items; track item.id) {

                <tr>

                  <td>{{ item.name }}</td>

                  <td>{{ item.price | currency:'INR' }}</td>

                  <td>

                    <button
                      [disabled]="item.quantity <= 1 || busy()"
                      (click)="update(item.productId, item.quantity - 1)">
                      -
                    </button>

                    {{ item.quantity }}

                    <button
                      [disabled]="item.quantity >= item.stock || busy()"
                      (click)="update(item.productId, item.quantity + 1)">
                      +
                    </button>

                  </td>

                  <td>{{ item.total | currency:'INR' }}</td>

                  <td>

                    <button class="delete-btn"
                            [disabled]="busy()"
                            (click)="remove(item.productId)">
                      Remove
                    </button>

                  </td>

                </tr>

              } @empty {

                <tr>
                  <td colspan="5">Your cart is empty.</td>
                </tr>

              }

            </tbody>

          </table>

        </div>

        <h2>
          Total Amount:
          {{ cart.totalAmount | currency:'INR' }}
        </h2>

        @if (cart.items.length > 0 && !busy()) {

          <a class="button"
             routerLink="/customer/checkout">
            Proceed to Checkout
          </a>

        }

      }

    </section>
  `
})
export class ShoppingComponent implements OnInit {

  private shopping = inject(ShoppingService);
  private catalog = inject(CatalogService);

  searchText = '';
  categoryId = 0;
  sort = 'name';
  page = 1;

  minPrice: number | null = null;
  maxPrice: number | null = null;

  message = signal('');
  busy = signal(false);

  categories$ = this.catalog.categories();

  cart$ = this.shopping.cart$;

  private searchSubject = new Subject<void>();

  results$ = this.searchSubject.pipe(

    startWith(undefined),

    switchMap(() =>
      this.shopping.search(
        this.searchText,
        this.categoryId,
        this.sort,
        this.page,
        this.minPrice,
        this.maxPrice
      ).pipe(
        catchError(() => {

          this.message.set('Unable to load products');

          return of({
            items: [],
            totalRecords: 0,
            page: 1,
            pageSize: 2,
            totalPages: 0
          });

        })
      )
    )
  );

  ngOnInit(): void {
    this.loadCart();
  }

  applyFilters(): void {

    if (
      (this.minPrice !== null && this.minPrice < 0) ||
      (this.maxPrice !== null && this.maxPrice < 0) ||
      (this.minPrice !== null &&
       this.maxPrice !== null &&
       this.minPrice > this.maxPrice)
    ) {
      this.message.set('Enter a valid price range');
      return;
    }

    this.message.set('');
    this.page = 1;
    this.searchSubject.next();
  }

  clearFilters(): void {

    this.searchText = '';
    this.categoryId = 0;
    this.sort = 'name';
    this.minPrice = null;
    this.maxPrice = null;

    this.applyFilters();
  }

  changePage(value: number): void {

    this.page = Math.max(1, this.page + value);

    this.searchSubject.next();
  }

  loadCart(): void {

    this.shopping.getCart().subscribe({

      next: cart => this.shopping.setCart(cart),

      error: () =>
        this.message.set('Unable to load cart')

    });
  }

  private execute(
    request: Observable<unknown>,
    successMessage: string
  ): void {

    if (this.busy()) return;

    this.busy.set(true);

    request.pipe(
      switchMap(() => this.shopping.getCart()),
      finalize(() => this.busy.set(false))
    ).subscribe({

      next: cart => {

        this.shopping.setCart(cart);
        this.message.set(successMessage);

      },

      error: err => this.message.set(
        err.error?.message || 'Cart operation failed'
      )

    });
  }

  add(productId: number): void {

    this.execute(
      this.shopping.add(productId),
      'Product added to cart'
    );
  }

  update(productId: number, quantity: number): void {

    this.execute(
      this.shopping.update(productId, quantity),
      'Quantity updated successfully'
    );
  }

  remove(productId: number): void {

    this.execute(
      this.shopping.remove(productId),
      'Product removed successfully'
    );
  }
}