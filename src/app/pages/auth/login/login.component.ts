// src/app/pages/auth/login/login.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  rememberMe: boolean = false;
  showPassword: boolean = false;
  loading: boolean = false;
  error: string = '';
  success: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (!this.email || !this.password) {
      this.error = 'Veuillez remplir tous les champs';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

     this.authService.login(this.email, this.password).subscribe({
      next: (response) => {
        this.loading = false;
        this.success = '✅ Connexion réussie !';
        
        // ✅ Récupérer le rôle après connexion
        const role = this.authService.getRoleFromToken();
        const userRole = role !== null ? parseInt(role) : 2; // 2 = Client par défaut
        console.log('👤 Rôle de l\'utilisateur :', role);
        
        setTimeout(() => {
          // ✅ Rediriger selon le rôle
          if (role === '0') {
            // Owner ou Admin → Dashboard
            this.router.navigate(['/dashboard']);
          } else if (userRole === 1 ) {
            this.router.navigate(['/dashboard']);
          } else {
            // Client → Page d'accueil
            this.router.navigate(['/']);
          }
        }, 1500);
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 401) {
          this.error = '❌ Email ou mot de passe incorrect';
        } else {
          this.error = '❌ Une erreur est survenue. Veuillez réessayer.';
        }
        console.error('Erreur de connexion :', err);
      }
    });
  }
}