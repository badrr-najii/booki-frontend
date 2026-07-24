// src/app/components/notification/notification.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule,Router  } from '@angular/router';
import { NotificationService } from '../../services/notification.service';
import { AuthService } from '../../services/auth.service'; 

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './notification.component.html',
  styleUrl: './notification.component.css'
})
export class NotificationComponent implements OnInit {
  notifications: any[] = [];
  unreadCount = 0;
  loading = false;
  showDropdown = false;

  constructor(
    private notificationService: NotificationService, 
    private authService: AuthService, 
    public router: Router) {}

  ngOnInit(): void {

    const token = this.authService.getToken();
  if (token) {
    this.loadNotifications();
    this.loadUnreadCount();
  }
  }

  loadNotifications(): void {
    this.loading = true;
    this.notificationService.getNotifications().subscribe({
      next: (data) => {
        this.notifications = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur notifications:', err);
        this.loading = false;
      }
    });
  }

  loadUnreadCount(): void {
    this.notificationService.getUnreadNotifications().subscribe({
      next: (data) => {
        this.unreadCount = data.length;
      },
      error: (err) => {
        console.error('Erreur chargement notifications non lues:', err);
         this.unreadCount = 0; // fallback
      }
      
    });
  }

  markAsRead(id: string): void {
    this.notificationService.markAsRead(id).subscribe({
      next: () => {
        this.loadNotifications();
        this.loadUnreadCount();
      },
      error: (err) => console.error(err)
    });
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.loadNotifications();
        this.loadUnreadCount();
      },
      error: (err) => console.error(err)
    });
  }

  deleteNotification(id: string): void {
    if (confirm('Supprimer cette notification ?')) {
      this.notificationService.deleteNotification(id).subscribe({
        next: () => {
          this.loadNotifications();
          this.loadUnreadCount();
        },
        error: (err) => console.error(err)
      });
    }
  }

  toggleDropdown(): void {
    this.showDropdown = !this.showDropdown;
    if (this.showDropdown) {
      this.loadNotifications();
    }
  }

  getIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'Booking': '📅',
      'Payment': '💰',
      'Reminder': '⏰',
      'Promotion': '🎁',
      'System': '⚙️',
      'General': '📌'
    };
    return icons[type] || '📌';
  }

  getTimeAgo(date: string): string {
    const diff = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 1) return 'À l\'instant';
    if (minutes < 60) return `${minutes} min`;
    if (hours < 24) return `${hours} h`;
    return `${days} j`;
  }
}