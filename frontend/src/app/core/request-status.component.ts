import {
  Component,
  inject,
  ChangeDetectionStrategy
} from '@angular/core';

import { UiStateService } from './ui-state.service';

@Component({

  selector: 'app-request-status',

  standalone: true,

  changeDetection: ChangeDetectionStrategy.OnPush,

  template: `

    @if (ui.loading()) {

      <div class="loading"
           role="status"
           aria-live="polite">

        <span class="spinner"></span>

        Loading...

      </div>

    }

    @if (ui.error()) {

      <div class="error-box" role="alert">

        <span>{{ ui.error() }}</span>

        <button type="button"
                aria-label="Dismiss error message"
                (click)="ui.clearError()">

          Dismiss

        </button>

      </div>

    }

  `,

  styles: [`

    .loading {

      display: flex;
      justify-content: center;
      align-items: center;
      gap: 10px;

      padding: 12px;

      background: #fef3c7;

      color: #713f12;

      border-radius: 8px;

      margin: 10px 0;

    }

    .spinner {

      width: 18px;

      height: 18px;

      border: 3px solid #e5d4a0;

      border-top-color: #204b3b;

      border-radius: 50%;

      animation: spin 0.8s linear infinite;

    }

    @keyframes spin {

      to {
        transform: rotate(360deg);
      }

    }

    @media (prefers-reduced-motion: reduce) {

      .spinner {
        animation: none;
      }

    }

    .error-box {

      display: flex;

      justify-content: space-between;

      align-items: center;

      flex-wrap: wrap;

      gap: 12px;

      padding: 15px;

      margin: 10px 0;

      background: #fef2f2;

      color: #991b1b;

      border: 1px solid #fecaca;

      border-radius: 8px;

    }

    button {

      padding: 8px 15px;

      border: none;

      border-radius: 6px;

      background: #991b1b;

      color: white;

      cursor: pointer;

    }

  `]
})
export class RequestStatusComponent {

  ui = inject(UiStateService);

}