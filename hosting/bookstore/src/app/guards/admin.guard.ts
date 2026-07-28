import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const role = authService.getUserRole();
  console.log('User Role in adminGuard:', role);
  if (role === 'admin') {
    console.log('Access granted to admin');
    return true;
  } else {
    console.log('Access denied. Redirecting to home.');
    router.navigate(['/']);
    return false;
  }
};