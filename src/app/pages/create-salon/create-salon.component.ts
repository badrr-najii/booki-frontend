// src/app/pages/create-salon/create-salon.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { SalonService } from '../../services/salon.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-create-salon',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './create-salon.component.html',
  styleUrl: './create-salon.component.css'
})
export class CreateSalonComponent {
  salon = {
    name: '',
    slug: '',
    description: '',
    address: '',
    city: '',
    phoneNumber: '',
    email: '',
    logoUrl: '',
    latitude: null,
    longitude: null
    // ❌ PAS d'ownerId ici
  };
  loading = false;
  error = '';
  success = '';

  constructor(
    private salonService: SalonService,
    private authService: AuthService,
    public router: Router
  ) {}

  onSubmit(): void {
    // Validation
    if (!this.salon.name || !this.salon.slug || !this.salon.city) {
      this.error = 'Veuillez remplir tous les champs obligatoires';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    // ✅ Vérifier que l'utilisateur est connecté
    if (!this.authService.isLoggedIn()) {
      this.error = 'Vous devez être connecté pour créer un salon';
      this.loading = false;
      return;
    }

    // ✅ Envoyer UNIQUEMENT les champs du DTO (sans OwnerId)
    const payload = {
      name: this.salon.name,
      slug: this.salon.slug,
      description: this.salon.description || '',
      address: this.salon.address || '',
      city: this.salon.city,
      phoneNumber: this.salon.phoneNumber || '',
      email: this.salon.email || '',
      logoUrl: this.salon.logoUrl || '',
      latitude: this.salon.latitude,
      longitude: this.salon.longitude
    };

    console.log('📤 Envoi des données :', payload);

    this.salonService.createSalon(payload).subscribe({
      next: (response) => {
        this.loading = false;
        this.success = '✅ Salon créé avec succès !';
        console.log('✅ Réponse :', response);
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 2000);
      },
      error: (err) => {
        this.loading = false;
        console.error('❌ Erreur :', err);
        if (err.error?.errors) {
          const errors = Object.values(err.error.errors).flat();
          this.error = errors.join(' ');
        } else if (err.error?.message) {
          this.error = err.error.message;
        } else {
          this.error = 'Erreur lors de la création du salon. Vérifiez les champs.';
        }
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}