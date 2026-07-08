// src/app/pages/confirm-email/confirm-email.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-confirm-email',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './confirm-email.component.html',
  styleUrl: './confirm-email.component.css'
})
export class ConfirmEmailComponent implements OnInit {
  loading = true;
  success = false;
  error = '';
  email = '';
  token = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.email = params['email'] || '';
       // ✅ Nettoyer le token : supprimer les espaces, retours à la ligne, etc.
      let rawToken = params['token'] || '';
      // Décoder, puis enlever tous les espaces et caractères invisibles
        this.token = decodeURIComponent(rawToken)
      .replace(/\s/g, '')      // Supprime tous les espaces
      .replace(/\n/g, '')      // Supprime les retours à la ligne
      .replace(/\r/g, '');     // Supprime les retours chariot
 

      console.log('📧 Email:', this.email);
    console.log('🔑 Token (décodé):', this.token);

      if (this.email && this.token) {
        this.confirmEmail();
      } else {
        this.loading = false;
        this.error = 'Lien de confirmation invalide';
      }
    });
  }

  confirmEmail(): void {
    this.loading = true;
    this.authService.confirmEmail(this.email, this.token).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 3000);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Erreur lors de la confirmation';
        console.error('❌ Erreur confirmation:', err);
      }
    });
  }
}