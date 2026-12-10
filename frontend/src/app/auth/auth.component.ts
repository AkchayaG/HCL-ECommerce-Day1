import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule, RouterLink],

  template: `
    <section class="panel management auth-panel">

      <h1>{{ registering ? 'Create Account' : 'Login' }}</h1>

      <form #authForm="ngForm" (ngSubmit)="submit()">

        @if (registering) {
          <label>Name</label>
          <input name="name" [(ngModel)]="name" required>
        }

        <label>Email</label>
        <input type="email" name="email"
               [(ngModel)]="email" required email>

        <label>Password</label>
        <input type="password" name="password"
               [(ngModel)]="password"
               [minlength]="registering ? 12 : 1"
               required>

        <button class="button" type="submit"
                [disabled]="authForm.invalid || busy()">
          {{ registering ? 'Register' : 'Login' }}
        </button>

      </form>

      <p role="status">{{ message() }}</p>

      @if (registering) {
        <p>Already registered?
          <a routerLink="/login">Login</a>
        </p>
      } @else {
        <p>New customer?
          <a routerLink="/register">Create Account</a>
        </p>
      }

    </section>
  `,

  styles: [`
    .auth-panel {
      max-width: 480px;
      margin: 40px auto;
      padding: 30px;
    }
  `]
})
export class AuthComponent {

  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  registering = this.route.snapshot.data['register'] === true;

  name = '';
  email = '';
  password = '';

  message = signal('');
  busy = signal(false);

  submit(): void {

    if (this.busy()) return;

    this.busy.set(true);
    this.message.set('');

    if (this.registering) {

      this.auth.register(
        this.name, this.email, this.password
      ).subscribe({
        next: () => {
          this.busy.set(false);
          this.router.navigate(['/login']);
        },
        error: err => {
          this.message.set(
            err.error?.message || 'Registration failed'
          );
          this.busy.set(false);
        }
      });

    } else {

      this.auth.login(
        this.email, this.password
      ).subscribe({
        next: user => {
          this.busy.set(false);

          this.router.navigate([
            user.role === 'Admin' ? '/admin' : '/customer'
          ]);
        },
        error: err => {
          this.message.set(
            err.error?.message || 'Login failed'
          );
          this.busy.set(false);
        }
      });
    }
  }
}
