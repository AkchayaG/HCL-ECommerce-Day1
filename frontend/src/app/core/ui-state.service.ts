import {
  Injectable,
  signal,
  computed
} from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UiStateService {

  private pendingRequests = signal(0);

  loading = computed(
    () => this.pendingRequests() > 0
  );

  error = signal('');

  startLoading(): void {

    this.pendingRequests.update(n => n + 1);

  }

  stopLoading(): void {

    this.pendingRequests.update(
      n => Math.max(0, n - 1)
    );

  }

  setError(message: string): void {

    this.error.set(message);

  }

  clearError(): void {

    this.error.set('');

  }
}