import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { describe, it, expect } from 'vitest';
import { CatalogService } from './catalog.service';

describe('CatalogService', () => {
  it('requests system status from the backend', () => {
    TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting()]});
    const service=TestBed.inject(CatalogService);
    const http=TestBed.inject(HttpTestingController);
    let result: boolean | undefined;
    service.status().subscribe(value=>result=value.connected);
    const request=http.expectOne('http://localhost:5050/api/status');
    expect(request.request.method).toBe('GET');
    request.flush({api:'Running',database:'Connected',connected:true});
    expect(result).toBe(true);
    http.verify();
  });
});
