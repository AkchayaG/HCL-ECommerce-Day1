import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { Observable } from 'rxjs';

import { StockDirective } from '../../shared/stock.directive';
import { StockPipe } from '../../shared/stock.pipe';
import { FeedbackComponent } from '../../shared/feedback.component';

import {
  CatalogService,
  Product,
  Category,
  ProductRequest
} from '../../core/catalog.service';

@Component({
  selector: 'app-manage-products',
  standalone: true,
  imports: [
    FormsModule,
    CurrencyPipe,
    StockDirective,
    StockPipe,
    FeedbackComponent
  ],
  templateUrl: './manage-products.component.html'
})
export class ManageProductsComponent implements OnInit {

  private catalog = inject(CatalogService);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  message = signal('');
  busy = signal(false);

  editId: number | null = null;

  form: ProductRequest = {
    name: '',
    price: 0,
    stock: 0,
    categoryId: 0
  };

  ngOnInit(): void {
    this.loadProducts();

    this.catalog.categories().subscribe({
      next: data => this.categories.set(data),
      error: () => this.message.set('Unable to load categories')
    });
  }

  loadProducts(): void {
    this.catalog.products().subscribe({
      next: data => this.products.set(data),
      error: () => this.message.set('Unable to load products')
    });
  }

  saveProduct(): void {

    if (
      this.busy() ||
      !this.form.name.trim() ||
      this.form.price < 0 ||
      this.form.stock < 0 ||
      this.form.categoryId <= 0
    ) {
      return;
    }

    const updating = this.editId !== null;
    const request: Observable<unknown> = this.editId === null      ? this.catalog.createProduct(this.form)
      : this.catalog.updateProduct(this.editId, this.form);

    this.busy.set(true);

    request.subscribe({
      next: () => {
        this.message.set(updating
          ? 'Product updated successfully'
          : 'Product added successfully');

        this.resetForm();
        this.loadProducts();
        this.busy.set(false);
      },
      error: err => {
        this.message.set(
          err.error?.message || 'Unable to save product'
        );
        this.busy.set(false);
      }
    });
  }

  editProduct(product: Product): void {

    this.editId = product.id;

    this.form = {
      name: product.name,
      price: product.price,
      stock: product.stock,
      categoryId: product.categoryId
    };

    this.message.set('');
  }

  deleteProduct(id: number): void {

    if (!confirm('Delete this product?')) {
      return;
    }

    this.catalog.deleteProduct(id).subscribe({
      next: () => {
        if (this.editId === id) {
          this.resetForm();
        }

        this.message.set('Product deleted successfully');
        this.loadProducts();
      },
      error: err => this.message.set(
        err.error?.message || 'Unable to delete product'
      )
    });
  }

  resetForm(): void {

    this.editId = null;

    this.form = {
      name: '',
      price: 0,
      stock: 0,
      categoryId: 0
    };
  }
}