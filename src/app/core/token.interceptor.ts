import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { catchError, switchMap, throwError } from 'rxjs';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.token;

  let authReq = req;
  if (token) {
    authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // If we hit 401 unauthorized, try to refresh the token, unless it's the login/refresh endpoint itself
      if (
        error.status === 401 &&
        !req.url.includes('/auth/login') &&
        !req.url.includes('/auth/refresh') &&
        !req.url.includes('/users/register')  // Don't try to refresh for registration endpoint
      ) {
        // Only try to refresh if we have a refresh token
        if (authService.refreshTokenValue) {
          return authService.refreshToken().pipe(
            switchMap(res => {
              const retriedReq = req.clone({
                headers: req.headers.set('Authorization', `Bearer ${res.access_token}`)
              });
              return next(retriedReq);
            }),
            catchError(refreshErr => {
              authService.logout();
              // Force redirection to login page
              window.location.href = '/login';
              return throwError(() => refreshErr);
            })
          );
        } else {
          // No refresh token available, logout and redirect
          authService.logout();
          window.location.href = '/login';
          return throwError(() => error);
        }
      }
      return throwError(() => error);
    })
  );
};
