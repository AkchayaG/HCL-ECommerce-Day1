import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import {
  CatalogService,
  Category
} from '../../core/catalog.service';

@Component({
  selector: 'app-manage-categories',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './manage-categories.component.html'
})
export class ManageCategoriesComponent implements OnInit {

  private catalog = inject(CatalogService);

  categories = signal<Category[]>([]);
  message = signal('');
  busy = signal(false);

  name = '';
  editId: number | null = null;

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {

    this.catalog.categories().subscribe({
      next: data => this.categories.set(data),
      error: () => this.message.set('Unable to load categories')
    });
  }

  saveCategory(): void {

    if (this.busy() || !this.name.trim()) {
      return;
    }
    const updating = this.editId !== null;
    const request: Observable<unknown> = this.editId === null
  ? this.catalog.createCategory(this.name)
  : this.catalog.updateCategory(this.editId, this.name);

    this.busy.set(true);

    request.subscribe({
      next: () => {
        this.message.set(updating
          ? 'Category updated successfully'
          : 'Category added successfully');

        this.resetForm();
        this.loadCategories();
        this.busy.set(false);
      },
      error: err => {
        this.message.set(
          err.error?.message || 'Unable to save category'
        );
        this.busy.set(false);
      }
    });
  }

  editCategory(category: Category): void {

    this.editId = category.id;
    this.name = category.name;
    this.message.set('');
  }

  deleteCategory(id: number): void {

    if (!confirm('Delete this category?')) {
      return;
    }

    this.catalog.deleteCategory(id).subscribe({
      next: () => {
        if (this.editId === id) {
          this.resetForm();
        }

        this.message.set('Category deleted successfully');
        this.loadCategories();
      },
      error: err => this.message.set(
        err.error?.message || 'Unable to delete category'
      )
    });
  }

  resetForm(): void {
    this.name = '';
    this.editId = null;
  }
}