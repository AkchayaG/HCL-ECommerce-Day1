import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  categoryId: number;
  categoryName: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface SystemStatus {
  api: string;
  database: string;
  connected: boolean;
}

export interface ProductRequest {
  name: string;
  price: number;
  stock: number;
  categoryId: number;
}

@Injectable({ providedIn: 'root' })
export class CatalogService {

  private readonly http = inject(HttpClient);

  private readonly base = 'http://localhost:5050/api';

  // Existing Day 1 Methods

  status(): Observable<SystemStatus> {
    return this.http.get<SystemStatus>(
      `${this.base}/status`
    );
  }

  products(): Observable<Product[]> {
    return this.http.get<Product[]>(
      `${this.base}/products`
    );
  }

  categories(): Observable<Category[]> {
    return this.http.get<Category[]>(
      `${this.base}/categories`
    );
  }

  // Product CRUD

  getProductById(id: number) {
    return this.http.get<Product>(
      `${this.base}/products/${id}`
    );
  }

  createProduct(product: ProductRequest) {
    return this.http.post<ProductRequest & { id: number }>(
      `${this.base}/products`, product
    );
  }

  updateProduct(id: number, product: ProductRequest) {
    return this.http.put<void>(
      `${this.base}/products/${id}`, product
    );
  }

  deleteProduct(id: number) {
    return this.http.delete<void>(
      `${this.base}/products/${id}`
    );
  }

  // Category CRUD

  getCategoryById(id: number) {
    return this.http.get<Category>(
      `${this.base}/categories/${id}`
    );
  }

  createCategory(name: string) {
    return this.http.post<Category>(
      `${this.base}/categories`, { name }
    );
  }

  updateCategory(id: number, name: string) {
    return this.http.put<void>(
      `${this.base}/categories/${id}`, { name }
    );
  }

  deleteCategory(id: number) {
    return this.http.delete<void>(
      `${this.base}/categories/${id}`
    );
  }
}