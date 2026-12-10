import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { Product } from '../core/catalog.service';

export interface SearchResult {
  items: Product[];
  totalRecords: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  price: number;
  stock: number;
  quantity: number;
  total: number;
}

export interface CartResponse {
  items: CartItem[];
  totalAmount: number;
}

@Injectable()
export class ShoppingService {

  private http = inject(HttpClient);

  private base = 'http://localhost:5050/api';

  private cartSubject =
    new BehaviorSubject<CartResponse | null>(null);

  cart$ = this.cartSubject.asObservable();

  search(
    name: string,
    categoryId: number,
    sort: string,
    page: number,
    minPrice: number | null,
    maxPrice: number | null
  ) {
    let params = new HttpParams()
      .set('search', name)
      .set('sort', sort)
      .set('page', page)
      .set('pageSize', 2);

    if (categoryId > 0) {
      params = params.set('categoryId', categoryId);
    }

    if (minPrice !== null) {
      params = params.set('minPrice', minPrice);
    }

    if (maxPrice !== null) {
      params = params.set('maxPrice', maxPrice);
    }

    return this.http.get<SearchResult>(
      `${this.base}/products/search`, { params }
    );
  }

  getCart() {
    return this.http.get<CartResponse>(
      `${this.base}/cart`
    );
  }

  setCart(cart: CartResponse) {
    this.cartSubject.next(cart);
  }

  add(productId: number) {
    return this.http.post(
      `${this.base}/cart/items`,
      { productId, quantity: 1 }
    );
  }

  update(productId: number, quantity: number) {
    return this.http.put(
      `${this.base}/cart/items/${productId}`,
      { quantity }
    );
  }

  remove(productId: number) {
    return this.http.delete(
      `${this.base}/cart/items/${productId}`
    );
  }
}