// src/app/guards/auth.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return false;
    }

    // ✅ Vérifier le rôle
    const role = this.authService.getRoleFromToken();
    const userRole = role !== null ? parseInt(role) : 2;
    
    if (userRole !== 0 && userRole !== 1) {
      this.router.navigate(['/']);
      return false;
    }

    return true;
  }
}