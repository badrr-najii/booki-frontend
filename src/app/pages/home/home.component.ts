// src/app/pages/home/home.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SalonService } from '../../services/salon.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  salons: any[] = [];
  loading = true;
  error = '';
  totalBookings = 0;

  constructor(private salonService: SalonService) {}

  ngOnInit(): void {
    this.loadSalons();
    this.loadStatistics();
    // ✅ Supprimer tout fragment de l'URL
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    // ✅ Rester en haut de page
    window.scrollTo(0, 0);
  }

  // ✅ Fonction UNIQUEMENT pour les boutons
  scrollToSalons(): void {
    console.log('🔽 Scroll vers les salons...');
    const element = document.getElementById('salons');
    if (element) {
      console.log('✅ Scroll en cours...');
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      console.warn('⚠️ Élément #salons non trouvé');
    }
  }

 getSalonImageUrl(salon: any): string {
  if (salon.logoUrl) {
    if (salon.logoUrl.startsWith('/uploads/')) {
      return `http://localhost:5001${salon.logoUrl}`;
    }
    if (salon.logoUrl.startsWith('uploads/')) {
      return `http://localhost:5001/${salon.logoUrl}`;
    }
    if (salon.logoUrl.startsWith('http')) {
      return salon.logoUrl;
    }
  }
  return this.getSalonImage(salon);
}

   getSalonImage(salon: any): string {
    const images: { [key: string]: string } = {
      'Elite Coiffure & Barbershop': 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&h=300&fit=crop',
      'Royal Coiffure Tradition': 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=300&fit=crop',
      'Street Barber House': 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&h=300&fit=crop',
      'VIP Barber Club': 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&h=300&fit=crop'
    };
    return images[salon.name] || 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&h=300&fit=crop';
  }

  loadSalons(): void {
  console.log('🔄 Chargement des salons...');
  this.salonService.getAllSalons().subscribe({
    next: (data: any[]) => {
      console.log('✅ Salons chargés :', data);
      this.salons = data.map((salon: any) => {
        // ✅ استعمل getSalonImageUrl بدلاً من getSalonImage
        let imageUrl = this.getSalonImageUrl(salon);
        return {
          ...salon,
          rating: (Math.random() * 2 + 3).toFixed(1),
          reviewCount: Math.floor(Math.random() * 100) + 10,
          imageUrl: imageUrl  // ✅ تأكد من وجود هذا السطر
        };
      });
      this.loading = false;
    },
    error: (err: any) => {
      console.error('❌ Erreur lors du chargement des salons', err);
      this.error = 'Impossible de charger les salons';
      this.loading = false;
    }
  });
}

  loadStatistics(): void {
    this.totalBookings = Math.floor(Math.random() * 100) + 50;
  }

  searchSalons(query: string): void {
    if (!query) {
      this.loadSalons();
      return;
    }
    this.salons = this.salons.filter((salon: any) => 
      salon.city?.toLowerCase().includes(query.toLowerCase()) ||
      salon.name?.toLowerCase().includes(query.toLowerCase())
    );
  }

  filterByCity(city: string): void {
    this.salonService.getAllSalons().subscribe({
      next: (data: any[]) => {
        this.salons = data.filter((salon: any) => salon.city === city)
                          .map((salon: any) => ({
                          ...salon,
                          rating: (Math.random() * 2 + 3).toFixed(1),
                          reviewCount: Math.floor(Math.random() * 100) + 10,
                          imageUrl: this.getSalonImageUrl(salon)
        }));
      },
      error: (err: any) => console.error(err)
    });
  }
}