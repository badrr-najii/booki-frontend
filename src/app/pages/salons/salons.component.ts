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
    
    // ✅ Scroll en haut de la page quand on arrive sur la page Salons
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  loadSalons(): void {
    this.loading = true;
    this.salonService.getAllSalons().subscribe({
      next: (data: any[]) => {
        this.salons = data.map((salon: any) => ({
          ...salon,
          rating: (Math.random() * 2 + 3).toFixed(1),
          reviewCount: Math.floor(Math.random() * 100) + 10,
          imageUrl: this.getSalonImage(salon)
        }));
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

  getSalonImage(salon: any): string {
    const images: { [key: string]: string } = {
      'Elite Coiffure & Barbershop': 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&h=300&fit=crop',
      'Elite Coiffure & Barbershop 2': 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=300&fit=crop',
      'Test Salon': 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&h=300&fit=crop'
    };
    return images[salon.name] || 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&h=300&fit=crop';
  }

  filterSalons(): void {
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