import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpEvent } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { HttpClient } from '@angular/common/http';
import { ReplaySubject, catchError, first, switchMap, throwError } from 'rxjs';

let isRefreshing = false;
let refreshSubject: ReplaySubject<string | null> | null = null;

function addAuthHeader(req: HttpRequest<unknown>, token: string | null) {
  if (!token) return req;
  return req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const http = inject(HttpClient);

  const token = auth.getToken();
  const authReq = addAuthHeader(req, token);

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      const original: any = req;
      if (error.status === 401 && !original._retry) {
        if (isRefreshing && refreshSubject) {
          return refreshSubject.pipe(
            first(),
            switchMap((t) => {
              if (!t) return throwError(() => error);
              const retried = addAuthHeader(req, t);
              return next(retried);
            })
          );
        }

        original._retry = true;
        isRefreshing = true;
        refreshSubject = new ReplaySubject<string | null>(1);

        return http
          .post<{ accessToken?: string }>(`/api/sageit/auth/refresh`, {}, { withCredentials: true })
          .pipe(
            switchMap((resp) => {
              const newToken = resp?.accessToken ?? null;
              if (newToken) auth.setToken(newToken);
              refreshSubject!.next(newToken);
              refreshSubject!.complete();
              isRefreshing = false;
              const retried = addAuthHeader(req, newToken);
              if (!newToken) return throwError(() => error);
              return next(retried);
            }),
            catchError((e) => {
              auth.setToken(null);
              refreshSubject!.next(null);
              refreshSubject!.complete();
              isRefreshing = false;
              return throwError(() => e);
            })
          );
      }
      return throwError(() => error);
    })
  );
};
