import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CartResponse } from '../shopping/shopping.service';

export interface CheckoutRequest {
  address: string;
  phone: string;
  paymentMethod: string;
  notes: string[];
}

export interface Order {
  id: number;
  orderDate: string;
  address: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  items: {
    productName: string;
    price: number;
    quantity: number;
    total: number;
  }[];
}

@Injectable({ providedIn: 'root' })
export class OrderService {

  private http = inject(HttpClient);

  private base = 'http://localhost:5050/api';

  getCart() {
    return this.http.get<CartResponse>(
      `${this.base}/cart`
    );
  }

  checkout(request: CheckoutRequest) {
    return this.http.post<{
      orderId: number;
      totalAmount: number;
      message: string;
    }>(`${this.base}/orders/checkout`, request);
  }

  getOrders() {
    return this.http.get<Order[]>(
      `${this.base}/orders`
    );
  }

  cancelOrder(id: number) {
    return this.http.post(
      `${this.base}/orders/${id}/cancel`, {}
    );
  }
}