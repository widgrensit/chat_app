import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const user = auth.currentUserValue;

  if (user?.access_token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${user.access_token}` },
    });
  }

  return next(req);
};
