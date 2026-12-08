import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, it, expect, vi } from 'vitest';
import { HomeComponent } from './home.component';
import { CatalogService } from '../../core/catalog.service';

describe('HomeComponent', () => {
  it('creates the page and displays live connection status on initialization', async () => {
    const status = vi.fn(() => of({ api: 'Running', database: 'Connected', connected: true }));
    await TestBed.configureTestingModule({ imports: [HomeComponent], providers: [provideRouter([]), {provide: CatalogService, useValue: {status}}] }).compileComponents();
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(status).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.textContent).toContain('Connected');
  });
  it('shows API failure without claiming a database connection', async () => {
    await TestBed.configureTestingModule({imports:[HomeComponent], providers:[provideRouter([]), {provide:CatalogService,useValue:{status:()=>throwError(()=>new Error('offline'))}}]}).compileComponents();
    const fixture=TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('API unavailable');
    expect(fixture.componentInstance.status()).toBeNull();
  });
});
