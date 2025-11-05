import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';
import { Router } from '@angular/router';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'accessToken';
  private user$ = new BehaviorSubject<any | null>(null);
  private loadingUser = false;

  constructor(private api: ApiService, private router: Router) {}

  get user(): Observable<any | null> {
    return this.user$.asObservable();
  }

  isAuthenticated(): boolean {
    return !!this.user$.value;
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  setToken(token: string | null) {
    if (token) localStorage.setItem(this.TOKEN_KEY, token);
    else localStorage.removeItem(this.TOKEN_KEY);
  }

  async init(): Promise<void> {
    if (this.loadingUser || this.user$.value) return;
    this.loadingUser = true;
    try {
      const me = await this.api.get<any>('/users/me').toPromise();
      this.user$.next(me ?? null);
    } catch (_) {
      this.user$.next(null);
    } finally {
      this.loadingUser = false;
    }
  }

  login(username: string, password: string): Observable<{ accessToken?: string; user?: any }> {
    return this.api.post<{ accessToken: string; tokenType: string }>('/auth/login', { username, password }).pipe(
      tap(async (resp) => {
        const accessToken = resp?.accessToken;
        if (accessToken) this.setToken(accessToken);
        try {
          const me = await this.api.get<any>('/users/me').toPromise();
          this.user$.next(me ?? null);
        } catch (_) {
          this.user$.next(null);
        }
      })
    ) as unknown as Observable<{ accessToken?: string; user?: any }>;
  }

  register(username: string, email: string, password: string): Observable<any> {
    return this.api.post('/auth/register', { username, email, password });
  }

  logout(): Observable<any> {
    this.setToken(null);
    this.user$.next(null);
    return this.api.post('/auth/logout', {}).pipe(tap(() => this.router.navigate(['/login'])));
  }
}
