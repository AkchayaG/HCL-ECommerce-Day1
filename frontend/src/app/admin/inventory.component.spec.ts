import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { describe, it, expect } from 'vitest';

import { InventoryComponent } from './inventory.component';
import { AdminService } from './admin.service';

describe('InventoryComponent', () => {

  it('should reject insufficient stock', () => {

    TestBed.configureTestingModule({
      imports: [InventoryComponent],
      providers: [provideHttpClient()]
    });

    const fixture =
      TestBed.createComponent(InventoryComponent);

    const component = fixture.componentInstance;

    const service = TestBed.inject(AdminService);

    service.products.set([
      {
        id: 1,
        name: 'Test Product',
        stock: 5,
        price: 100,
        categoryName: 'Test',
        status: 'Low Stock'
      }
    ]);

    component.productId = 1;
    component.quantity = -10;
    component.reason = 'Testing';

    component.adjustStock();

    expect(component.validationMessage()).toBe(
      'Insufficient stock'
    );

  });

});