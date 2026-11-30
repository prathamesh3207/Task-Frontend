import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
 const router = inject(Router);
  
  // 1. Retrieve your stored token (e.g., from localStorage or an AuthService)
   const token = localStorage.getItem('token'); // <-- Verify this exact key in DevTools -> Application -> Local Storage!
  console.log('Interceptor running for:', req.url, 'Token found:', !!token);

  // 2. Clone the request and attach the Bearer token if it exists
  let clonedReq = req;
  if (token) {
    clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  // 3. Pass the request forward and handle HTTP errors globally
  return next(clonedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        // Token is invalid or expired -> clear storage and redirect to login
        localStorage.removeItem('token');
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
  
};
