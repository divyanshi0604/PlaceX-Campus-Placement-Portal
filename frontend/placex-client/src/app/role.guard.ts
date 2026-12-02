
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isLoggedIn()) {
      return router.createUrlTree(['/login']);
    }

    const user = authService.getUser();

    if (!user || !allowedRoles.includes(user.role)) {
      if (user?.role === 'Admin') {
        return router.createUrlTree(['/admin/dashboard']);
      }

      if (user?.role === 'Recruiter') {
        return router.createUrlTree(['/recruiter/dashboard']);
      }

      if (user?.role === 'Student') {
        return router.createUrlTree(['/student/dashboard']);
      }

      return router.createUrlTree(['/login']);
    }

    return true;
  };
};
