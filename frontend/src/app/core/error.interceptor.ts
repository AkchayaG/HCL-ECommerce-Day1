import { inject } from '@angular/core';

import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import {
  catchError,
  finalize,
  throwError
} from 'rxjs';

import { UiStateService } from './ui-state.service';

export const errorInterceptor: HttpInterceptorFn =
  (req, next) => {

    if (!req.url.startsWith(
      'http://localhost:5050/api/'
    )) {

      return next(req);

    }

    const ui = inject(UiStateService);

    ui.startLoading();

    ui.clearError();

    return next(req).pipe(

      catchError((err: HttpErrorResponse) => {

        let message = 'Unable to complete request';

        switch (err.status) {

          case 0:

            message =
              'Unable to connect to server. Please try again.';

            break;

          case 400:

            message =
              'Please enter valid details.';

            break;

          case 401:

            message =
              'Invalid credentials or session expired. Please log in.';

            break;

          case 403:

            message =
              'You do not have permission.';

            break;

          case 404:

            message =
              'Requested data not found.';

            break;

          case 409:

            message =
              'Data conflict. Please refresh and try again.';

            break;

          default:

            if (err.status >= 500) {

              message =
                'Server error. Please try again later.';

            }
        }

        ui.setError(message);

        return throwError(() => err);

      }),

      finalize(() => ui.stopLoading())

    );
  };