import {
  Injectable,
  inject,
  signal,
  computed
} from '@angular/core';

import { HttpClient } from '@angular/common/http';

import {
  forkJoin,
  switchMap,
  finalize,
  tap,
  catchError,
  EMPTY
} from 'rxjs';

export interface InventoryProduct {
  id: number;
  name: string;
  stock: number;
  price: number;
  categoryName: string;
  status: string;
}

export interface InventoryHistory {
  id: number;
  productName: string;
  previousStock: number;
  quantityChanged: number;
  currentStock: number;
  reason: string;
  updatedAt: string;
}

export interface Dashboard {
  totalProducts: number;
  totalCategories: number;
  totalCustomers: number;
  totalOrders: number;
  placedOrders: number;
  cancelledOrders: number;
  totalStock: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalSales: number;

  categorySummary: {
    categoryName: string;
    productCount: number;
    totalStock: number;
  }[];
}

@Injectable({ providedIn: 'root' })

export class AdminService {

  private http = inject(HttpClient);

  private base = 'http://localhost:5050/api/admin';

  dashboard = signal<Dashboard | null>(null);

  products = signal<InventoryProduct[]>([]);

  history = signal<InventoryHistory[]>([]);

  busy = signal(false);

  message = signal('');

  lowStock = computed(() =>
    this.products().filter(p =>
      p.stock > 0 && p.stock <= 5
    )
  );

  outOfStock = computed(() =>
    this.products().filter(p => p.stock === 0)
  );

  stockValue = computed(() =>
    this.products().reduce(
      (total, p) => total + p.stock * p.price,
      0
    )
  );

  private fetchData() {

    return forkJoin({

      dashboard: this.http.get<Dashboard>(
        `${this.base}/dashboard`
      ),

      products: this.http.get<InventoryProduct[]>(
        `${this.base}/inventory`
      ),

      history: this.http.get<InventoryHistory[]>(
        `${this.base}/inventory/history`
      )

    }).pipe(

      tap(data => {

        this.dashboard.set(data.dashboard);

        this.products.set(data.products);

        this.history.set(data.history);

      })

    );
  }

  load(): void {

    if (this.busy()) return;

    this.busy.set(true);

    this.message.set('');

    this.fetchData().pipe(

      finalize(() => this.busy.set(false))

    ).subscribe({

      error: () =>
        this.message.set('Unable to load admin data')

    });
  }

  adjustStock(
    id: number,
    quantity: number,
    reason: string
  ): void {

    if (this.busy()) return;

    this.busy.set(true);

    this.message.set('');

    this.http.post<{ message: string }>(

      `${this.base}/inventory/${id}/adjust`,

      { quantity, reason }

    ).pipe(

      switchMap(result => {

        this.message.set(result.message);

        return this.fetchData().pipe(

          catchError(() => {

            this.message.set(
              'Stock saved. Refresh to load latest data.'
            );

            return EMPTY;

          })

        );

      }),

      finalize(() => this.busy.set(false))

    ).subscribe({

      error: err => this.message.set(
        err.error?.message || 'Stock update failed'
      )

    });
  }
}