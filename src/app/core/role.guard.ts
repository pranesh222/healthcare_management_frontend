import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const allowedRoles = route.data?.['roles'] as Array<string>;
  const userRole = authService.getRole();

  if (userRole && allowedRoles && allowedRoles.includes(userRole)) {
    return true;
  }

  // If role is invalid, redirect to main dashboard
  router.navigate(['/dashboard']);
  return false;
};
