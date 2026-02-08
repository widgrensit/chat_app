import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { User } from '../models/user.model';

const USER_KEY = 'chatapp_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private currentUserSignal = signal<User | null>(this.loadUser());

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isLoggedIn = computed(() => !!this.currentUserSignal());

  get currentUserValue(): User | null {
    return this.currentUserSignal();
  }

  login(username: string, password: string) {
    return this.http
      .post<{ access_token: string }>(`${environment.apiUrl}/login`, { username, password })
      .pipe(
        map((response) => {
          const decoded = JSON.parse(atob(response.access_token.split('.')[1]));
          const user: User = { ...decoded, access_token: response.access_token };
          return user;
        }),
        tap((user) => {
          localStorage.setItem(USER_KEY, JSON.stringify(user));
          this.currentUserSignal.set(user);
        })
      );
  }

  logout() {
    localStorage.removeItem(USER_KEY);
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  private loadUser(): User | null {
    const stored = localStorage.getItem(USER_KEY);
    if (!stored) return null;
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
}
