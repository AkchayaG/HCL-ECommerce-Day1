import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product { id: number; name: string; price: number; stock: number; categoryId: number; categoryName: string; }
export interface Category { id: number; name: string; }
export interface SystemStatus { api: string; database: string; connected: boolean; }

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);
  private readonly base = 'http://localhost:5050/api';
  status(): Observable<SystemStatus> { return this.http.get<SystemStatus>(`${this.base}/status`); }
  products(): Observable<Product[]> { return this.http.get<Product[]>(`${this.base}/products`); }
  categories(): Observable<Category[]> { return this.http.get<Category[]>(`${this.base}/categories`); }
}
