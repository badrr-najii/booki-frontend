// src/app/pages/salons/salons.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SalonService } from '../../services/salon.service';

@Component({
  selector: 'app-salons',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './salons.component.html',
  styleUrl: './salons.component.css'
})
export class SalonsComponent implements OnInit {
  salons: any[] = [];
  filteredSalons: any[] = [];
  loading = true;
  error = '';
  searchQuery = '';
  selectedCity = '';
  cities: string[] = [];

  constructor(private salonService: SalonService) {}

  ngOnInit(): void {
    this.loadSalons();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  loadSalons(): void {
  this.loading = true;
  this.salonService.getAllSalons().subscribe({
    next: (data: any[]) => {
      console.log('📦 Données brutes reçues:', data);

      this.salons = data.map((salon: any) => {
        let imageUrl = this.getSalonImageUrl(salon);
        
        // ✅ هذا هو الـ log المهم
        console.log(`🔍 Salon: ${salon.name}`);
        console.log(`   📁 LogoUrl (brut): ${salon.logoUrl}`);
        console.log(`   🖼️ ImageUrl (générée): ${imageUrl}`);
        
        return {
          ...salon,
          rating: (Math.random() * 2 + 3).toFixed(1),
          reviewCount: Math.floor(Math.random() * 100) + 10,
          imageUrl: imageUrl  // ✅ تأكد من وجود هذا السطر
        };
      });
      
      console.log('✅ بعد التعديل - salons avec imageUrl:', this.salons);
      
      this.filteredSalons = this.salons;
      this.cities = [...new Set(data.map(s => s.city).filter(Boolean))];
      this.loading = false;
    },
    error: (err: any) => {
      this.error = 'Impossible de charger les salons';
      this.loading = false;
      console.error(err);
    }
  });
}

 getSalonImageUrl(salon: any): string {
  console.log(`🔧 getSalonImageUrl pour: ${salon.name}, logoUrl:`, salon.logoUrl);
  
  if (salon.logoUrl) {
    if (salon.logoUrl.startsWith('/uploads/')) {
      const url = `http://localhost:5001${salon.logoUrl}`;
      console.log(`   ✅ رابط مُولّد: ${url}`);
      return url;
    }
    if (salon.logoUrl.startsWith('uploads/')) {
      const url = `http://localhost:5001/${salon.logoUrl}`;
      console.log(`   ✅ رابط مُولّد: ${url}`);
      return url;
    }
    if (salon.logoUrl.startsWith('http')) {
      console.log(`   ✅ رابط موجود: ${salon.logoUrl}`);
      return salon.logoUrl;
    }
  }
  console.log(`   ❌ استخدام الصورة الافتراضية`);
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

  filterSalons(): void {
     console.log('🔍 Filtering salons...');
    this.filteredSalons = this.salons.filter(salon => {
      const matchSearch = salon.name?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                          salon.city?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                          salon.address?.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchCity = !this.selectedCity || salon.city === this.selectedCity;
      return matchSearch && matchCity;
    });
  }

  onSearch(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
    this.filterSalons();
  }

  onCityChange(city: string): void {
    this.selectedCity = city;
    this.filterSalons();
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.selectedCity = '';
    this.filteredSalons = this.salons;
  }
}