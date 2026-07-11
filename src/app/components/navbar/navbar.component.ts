// src/app/components/navbar/navbar.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { filter } from 'rxjs/operators';
import { NotificationComponent } from '../notification/notification.component'; 

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, NotificationComponent],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit {
  isLoggedIn: boolean = false;
  userName: string = '';
  currentUrl: string = '';
  userRole: number = 2; // ✅ AJOUTER : rôle par défaut = Client

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.updateUserStatus();

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.currentUrl = event.url;
      this.updateUserStatus();
    });
  }

  updateUserStatus(): void {
  this.isLoggedIn = this.authService.isLoggedIn();
   console.log('🔑 isLoggedIn:', this.isLoggedIn);
  if (this.isLoggedIn) {
    const name = this.authService.getNameFromToken();
    this.userName = name || 'Utilisateur';

    // ✅ Récupérer le rôle
      const token = this.authService.getToken();
      console.log('🔑 Token:', token);
    
    // ✅ Récupérer le rôle
    const role = this.authService.getRoleFromToken();
    console.log('👤 Rôle brut:', role);
    this.userRole = role !== null ? parseInt(role) : 2;
    console.log('👤 Rôle utilisateur :', this.userRole);

    const roleNames: { [key: number]: string } = {
        0: 'Owner',
        1: 'Admin',
        2: 'Client'
      };
            console.log(`👤 Rôle: ${roleNames[this.userRole] || 'Inconnu'}`);

  }
}
  goToHome(): void {
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    if (this.currentUrl === '/' || this.currentUrl === '') {
      window.location.reload();
    } else {
      window.location.href = '/';
    }
  }

  logout(): void {
    this.authService.logout();
    this.isLoggedIn = false;
    window.location.href = '/';
  }
}