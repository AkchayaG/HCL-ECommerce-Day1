import { TestBed } from '@angular/core/testing';

import {
  describe,
  it,
  expect
} from 'vitest';

import {
  RequestStatusComponent
} from './request-status.component';

import { UiStateService } from './ui-state.service';

describe('RequestStatusComponent', () => {

  it('should display loading and error messages', () => {

    TestBed.configureTestingModule({

      imports: [RequestStatusComponent]

    });

    const fixture = TestBed.createComponent(
      RequestStatusComponent
    );

    const ui = TestBed.inject(UiStateService);

    ui.startLoading();

    fixture.detectChanges();

    expect(
      fixture.nativeElement.textContent
    ).toContain('Loading');

    ui.stopLoading();

    ui.setError('Server error');

    fixture.detectChanges();

    expect(
      fixture.nativeElement.textContent
    ).toContain('Server error');

  });

});