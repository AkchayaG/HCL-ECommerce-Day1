import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, it, expect } from 'vitest';
import { CatalogService } from '../../core/catalog.service';
import { ProductsComponent } from './products.component';

describe('ProductsComponent', () => {
  it('renders a product returned by the API service', async () => {
    await TestBed.configureTestingModule({imports:[ProductsComponent],providers:[{provide:CatalogService,useValue:{products:()=>of([{id:1,name:'Headphones',price:1499,stock:15,categoryId:1,categoryName:'Electronics'}])}}]}).compileComponents();
    const fixture=TestBed.createComponent(ProductsComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Headphones');
    expect(fixture.nativeElement.textContent).toContain('15 in stock');
  });
});
