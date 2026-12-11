import { TestBed } from '@angular/core/testing';

import {
  HttpClient,
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach
} from 'vitest';

import { errorInterceptor } from './error.interceptor';

import { UiStateService } from './ui-state.service';

describe('ErrorInterceptor', () => {

  let http: HttpClient;

  let controller: HttpTestingController;

  let ui: UiStateService;

  const url = 'http://localhost:5050/api/products';

  beforeEach(() => {

    TestBed.configureTestingModule({

      providers: [

        provideHttpClient(
          withInterceptors([errorInterceptor])
        ),

        provideHttpClientTesting()

      ]

    });

    http = TestBed.inject(HttpClient);

    controller = TestBed.inject(HttpTestingController);

    ui = TestBed.inject(UiStateService);

  });

  afterEach(() => controller.verify());

  it('should handle successful requests', () => {

    http.get(url).subscribe();

    expect(ui.loading()).toBe(true);

    controller.expectOne(url).flush([]);

    expect(ui.loading()).toBe(false);

  });

  it('should handle server errors', () => {

    http.get(url).subscribe({
      error: () => {}
    });

    controller.expectOne(url).flush(
      {},
      {
        status: 500,
        statusText: 'Server Error'
      }
    );

    expect(ui.error()).toBe(
      'Server error. Please try again later.'
    );

    expect(ui.loading()).toBe(false);

  });

  it('should handle forbidden requests', () => {

    http.get(url).subscribe({
      error: () => {}
    });

    controller.expectOne(url).flush(
      {},
      {
        status: 403,
        statusText: 'Forbidden'
      }
    );

    expect(ui.error()).toBe(
      'You do not have permission.'
    );

  });

  it('should handle unauthorized requests', () => {

    http.get(url).subscribe({
      error: () => {}
    });

    controller.expectOne(url).flush(
      {},
      {
        status: 401,
        statusText: 'Unauthorized'
      }
    );

    expect(ui.error()).toContain('log in');

    expect(ui.loading()).toBe(false);

  });

  it('should handle network errors', () => {

    http.get(url).subscribe({
      error: () => {}
    });

    controller.expectOne(url).error(
      new ProgressEvent('error')
    );

    expect(ui.error()).toBe(
      'Unable to connect to server. Please try again.'
    );

    expect(ui.loading()).toBe(false);

  });

});