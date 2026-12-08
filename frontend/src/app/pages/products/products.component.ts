import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { CatalogService, Product } from '../../core/catalog.service';

@Component({
  selector: 'app-products', standalone: true, imports: [CurrencyPipe],
  template: `
  <section class="page-heading"><p class="eyebrow">CATALOGUE / PREVIEW</p><h1>Explore products</h1><p>Read-only sample products loaded from SQL Server through the .NET API.</p></section>
  @if(loading()){<p role="status">Loading products…</p>}
  @if(error()){<p class="notice" role="alert">{{error()}}</p><button class="button secondary" (click)="load()">Retry</button>}
  @if(!loading() && !error() && products().length === 0){<p>No products available.</p>}
  <div class="product-grid">
    @for(product of products(); track product.id){
      <article class="panel product"><div class="product-art" aria-hidden="true">{{product.name.slice(0, 2).toUpperCase()}}</div><span class="eyebrow">{{product.categoryName}}</span><h2>{{product.name}}</h2><strong>{{product.price | currency:'INR':'symbol':'1.0-2'}}</strong><p>{{product.stock}} in stock</p></article>
    }
  </div>`
})
export class ProductsComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading.set(true); this.error.set('');
    this.catalog.products().subscribe({
      next: products => { this.products.set(products); this.loading.set(false); },
      error: () => { this.error.set('Unable to load products. Check API and SQL Server.'); this.loading.set(false); }
    });
  }
}
