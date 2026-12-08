import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogService, SystemStatus } from '../../core/catalog.service';

@Component({
  selector: 'app-home', standalone: true, imports: [FormsModule, RouterLink],
  templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  readonly status = signal<SystemStatus | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');
  visitorName = '';
  readonly title = 'Your shopping journey starts here.';
  ngOnInit(): void { this.refresh(); }
  refresh(): void {
    this.loading.set(true); this.error.set(''); this.status.set(null);
    this.catalog.status().subscribe({
      next: value => { this.status.set(value); this.loading.set(false); },
      error: () => { this.error.set('API unavailable. Start the backend on port 5050.'); this.loading.set(false); }
    });
  }
}
