import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

export interface LoginResponse {
  token: string;
  name: string;
  email: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  private http = inject(HttpClient);
  private router = inject(Router);

  private base = 'http://localhost:5050/api/auth';

  register(name: string, email: string, password: string) {
    return this.http.post(`${this.base}/register`, {
      name, email, password
    });
  }

  login(email: string, password: string) {
    return this.http.post<LoginResponse>(
      `${this.base}/login`, { email, password }
    ).pipe(
      tap(user => {
        sessionStorage.setItem('token', user.token);
        sessionStorage.setItem('role', user.role);
        sessionStorage.setItem('name', user.name);
      })
    );
  }

  getToken(): string | null {
    return sessionStorage.getItem('token');
  }

  getRole(): string | null {
    return sessionStorage.getItem('role');
  }

  getName(): string {
    return sessionStorage.getItem('name') || '';
  }

  isLoggedIn(): boolean {
    const token = this.getToken();

    if (!token) return false;

    try {
      const payload = token.split('.')[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/');

      const claims = JSON.parse(atob(payload));

      return claims.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  logout(): void {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('role');
    sessionStorage.removeItem('name');

    this.router.navigate(['/login']);
  }
}