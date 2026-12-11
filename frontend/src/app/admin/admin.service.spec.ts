import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach
} from 'vitest';

import { AdminService } from './admin.service';

describe('AdminService', () => {

  let service: AdminService;
  let http: HttpTestingController;

  const base = 'http://localhost:5050/api/admin';

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AdminService);
    http = TestBed.inject(HttpTestingController);

  });

  afterEach(() => http.verify());

  it('should calculate low stock', () => {

    service.products.set([
      {
        id: 1,
        name: 'Test Product',
        stock: 3,
        price: 100,
        categoryName: 'Test',
        status: 'Low Stock'
      }
    ]);

    expect(service.lowStock().length).toBe(1);

  });

  it('should calculate inventory value', () => {

    service.products.set([
      {
        id: 1,
        name: 'Test Product',
        stock: 10,
        price: 100,
        categoryName: 'Test',
        status: 'In Stock'
      }
    ]);

    expect(service.stockValue()).toBe(1000);

  });

  it('should identify out of stock products', () => {

    service.products.set([
      {
        id: 1,
        name: 'Test Product',
        stock: 0,
        price: 100,
        categoryName: 'Test',
        status: 'Out of Stock'
      }
    ]);

    expect(service.outOfStock().length).toBe(1);

  });

  it('should load dashboard and inventory', () => {

    service.load();

    http.expectOne(`${base}/dashboard`).flush({
      totalProducts: 4,
      totalCategories: 3,
      totalCustomers: 2,
      totalOrders: 1,
      placedOrders: 0,
      cancelledOrders: 1,
      totalStock: 93,
      lowStockProducts: 0,
      outOfStockProducts: 0,
      totalSales: 0,
      categorySummary: []
    });

    http.expectOne(`${base}/inventory`).flush([]);

    http.expectOne(`${base}/inventory/history`).flush([]);

    expect(service.dashboard()?.totalStock).toBe(93);

    expect(service.busy()).toBe(false);

  });

  it('should reject invalid stock adjustment', () => {

    service.adjustStock(1, -100, 'Test');

    const req = http.expectOne(
      `${base}/inventory/1/adjust`
    );

    expect(req.request.method).toBe('POST');

    req.flush(
      { message: 'Invalid stock adjustment' },
      { status: 409, statusText: 'Conflict' }
    );

    expect(service.message()).toBe(
      'Invalid stock adjustment'
    );

  });

});