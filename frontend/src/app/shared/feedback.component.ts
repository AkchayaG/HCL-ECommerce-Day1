import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-feedback',
  standalone: true,
  template: `
    @if (message) {
      <p class="notice" role="status">{{ message }}</p>
    }
  `
})
export class FeedbackComponent {

  @Input() message = '';
}