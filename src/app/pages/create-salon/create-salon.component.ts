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
    latitude: null as number | null,
    longitude: null as number | null
  };

  // ✅ IMPORTANT: Pour l'upload d'image (méthode FormData)
  selectedFile: File | null = null;
  imagePreview: string | null = null;

  loading = false;
  error = '';
  success = '';

  constructor(
    private salonService: SalonService,
    private authService: AuthService,
    public router: Router
  ) {}

  // ✅ Méthode pour sélectionner un fichier
   onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  // ✅ Supprimer l'image sélectionnée
   removeImage(): void {
    this.selectedFile = null;
    this.imagePreview = null;
    const fileInput = document.getElementById('logoFile') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  }

  onSubmit(): void {
    if (!this.salon.name || !this.salon.slug || !this.salon.city) {
      this.error = 'Veuillez remplir tous les champs obligatoires';
      return;
    }

    if (!this.authService.isLoggedIn()) {
      this.error = 'Vous devez être connecté pour créer un salon';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    // ✅ SI UNE IMAGE EST SÉLECTIONNÉE → UTILISER FormData
    if (this.selectedFile) {
      const formData = new FormData();
      formData.append('Name', this.salon.name);
      formData.append('Slug', this.salon.slug);
      formData.append('Description', this.salon.description || '');
      formData.append('Address', this.salon.address || '');
      formData.append('City', this.salon.city);
      formData.append('PhoneNumber', this.salon.phoneNumber || '');
      formData.append('Email', this.salon.email || '');
      formData.append('Latitude', this.salon.latitude?.toString() || '');
      formData.append('Longitude', this.salon.longitude?.toString() || '');
      formData.append('LogoImage', this.selectedFile);

      console.log('📤 Envoi avec FormData (image upload)');

      this.salonService.createSalonWithImage(formData).subscribe({
        next: (response) => {
          this.loading = false;
          this.success = '✅ Salon créé avec succès ! L\'image a été uploadée.';
          console.log('✅ Réponse:', response);
          setTimeout(() => this.router.navigate(['/dashboard']), 2000);
        },
        error: (err) => {
          this.loading = false;
          this.error = err.error?.error || 'Erreur lors de la création du salon';
          console.error('❌ Erreur:', err);
        }
      });
    } else {
      // ✅ SANS IMAGE → JSON normal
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

      console.log('📤 Envoi sans image (JSON)');

      this.salonService.createSalon(payload).subscribe({
        next: (response) => {
          this.loading = false;
          this.success = '✅ Salon créé avec succès !';
          setTimeout(() => this.router.navigate(['/dashboard']), 2000);
        },
        error: (err) => {
          this.loading = false;
          this.error = err.error?.error || 'Erreur lors de la création du salon';
          console.error(err);
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}