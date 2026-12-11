import { TestBed } from '@angular/core/testing';

import {
  describe,
  it,
  expect,
  beforeEach
} from 'vitest';

import { UiStateService } from './ui-state.service';

describe('UiStateService', () => {

  let service: UiStateService;

  beforeEach(() => {

    TestBed.configureTestingModule({});

    service = TestBed.inject(UiStateService);

  });

  it('should start loading', () => {

    service.startLoading();

    expect(service.loading()).toBe(true);

  });

  it('should stop loading', () => {

    service.startLoading();
    service.stopLoading();

    expect(service.loading()).toBe(false);

  });

  it('should handle multiple requests', () => {

    service.startLoading();
    service.startLoading();

    service.stopLoading();

    expect(service.loading()).toBe(true);

    service.stopLoading();

    expect(service.loading()).toBe(false);

  });

  it('should display and clear errors', () => {

    service.setError('Server error');

    expect(service.error()).toBe('Server error');

    service.clearError();

    expect(service.error()).toBe('');

  });

});