// src/app/pages/dashboard/dashboard.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SalonService } from '../../services/salon.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  userName: string = '';
  userEmail: string = '';
  salons: any[] = [];
  loading = true;

  constructor(
    private authService: AuthService,
    private salonService: SalonService
  ) {}

  ngOnInit(): void {
    // ✅ Récupérer le nom depuis le token
    let name = this.authService.getNameFromToken();
    
    // ✅ Si le nom est null, utiliser l'email comme fallback
    if (!name || name === 'Utilisateur') {
      const email = this.authService.getEmailFromToken();
      if (email) {
        // Extraire la partie avant @ et remplacer . par espace
        name = email.split('@')[0].replace(/\./g, ' ');
        // Mettre en majuscule la première lettre de chaque mot
        name = name.split(' ').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
      } else {
        name = 'Utilisateur';
      }
    }
    
    this.userName = name;
    this.userEmail = this.authService.getEmailFromToken() || '';
    
    console.log('👤 Nom affiché :', this.userName);
    console.log('📧 Email :', this.userEmail);
    
    this.loadSalons();
  }

  loadSalons(): void {
    this.salonService.getMySalons().subscribe({
      next: (data) => {
        this.salons = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('❌ Erreur chargement salons:', err);
        this.loading = false;
      }
    });
  }

  getTotalBookings(salon: any): number {
    return salon.bookings?.length || 0;
  }

  getTotalServices(salon: any): number {
    return salon.services?.length || 0;
  }

  getTotalEmployees(salon: any): number {
    return salon.employees?.length || 0;
  }
}