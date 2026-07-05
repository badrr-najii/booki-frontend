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
    // ✅ Log des données envoyées
    console.log('📤 Données envoyées :', this.user);
    
    // ✅ Vérifier que l'URL de l'API est correcte
    console.log('🌐 URL API :', this.authService['API_URL']);
    
    // Validation
    if (!this.user.fullName || !this.user.email || !this.user.password || !this.user.phoneNumber) {
      this.error = 'Veuillez remplir tous les champs';
      return;
    }

    if (this.user.password.length < 6) {
      this.error = 'Le mot de passe doit contenir au moins 6 caractères';
      return;
    }

    // ✅ Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.user.email)) {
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

    this.authService.register(this.user).subscribe({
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
        
        // ✅ Log détaillé de l'erreur
        console.log('❌ Status :', err.status);
        console.log('❌ Message :', err.message);
        console.log('❌ Erreur :', err.error);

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
