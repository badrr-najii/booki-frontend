// src/app/pages/auth/register/register.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  user = {
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    role: 2
  };
  acceptTerms: boolean = false;
  showPassword: boolean = false;
  loading: boolean = false;
  error: string = '';
  success: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  hasNumber(value: string): boolean {
    return /\d/.test(value);
  }

  hasUpperCase(value: string): boolean {
    return /[A-Z]/.test(value);
  }

   onSubmit(): void {
  // ✅ Convertir le rôle en nombre
  const payload = {
    ...this.user,
    role: Number(this.user.role)
  };

  console.log('📤 Données envoyées :', payload);

  // Validation
  if (!payload.fullName || !payload.email || !payload.password || !payload.phoneNumber) {
    this.error = 'Veuillez remplir tous les champs';
    return;
  }

  if (payload.password.length < 6) {
    this.error = 'Le mot de passe doit contenir au moins 6 caractères';
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(payload.email)) {
    this.error = 'Veuillez entrer un email valide';
    return;
  }

  if (!this.acceptTerms) {
    this.error = 'Veuillez accepter les conditions d\'utilisation';
    return;
  }

  this.loading = true;
  this.error = '';
  this.success = '';

  this.authService.register(payload).subscribe({
    next: (response) => {
      console.log('✅ Inscription réussie :', response);
      this.loading = false;
      this.success = '✅ Inscription réussie ! Un email de confirmation vous a été envoyé.';
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 3000);
    },
    error: (err) => {
      this.loading = false;
      console.error('❌ Erreur d\'inscription :', err);
      
      if (err.error?.errors) {
        const errors = Object.values(err.error.errors).flat();
        this.error = errors.join(' ');
      } else if (err.error?.message) {
        this.error = err.error.message;
      } else if (err.error) {
        this.error = err.error;
      } else {
        this.error = '❌ Une erreur est survenue. Veuillez réessayer.';
      }
    }
  });
}
}
