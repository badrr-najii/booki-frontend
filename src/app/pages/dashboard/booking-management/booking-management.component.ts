// src/app/pages/dashboard/booking-management/booking-management.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { BookingService } from '../../../services/booking.service';

@Component({
  selector: 'app-booking-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './booking-management.component.html',
  styleUrl: './booking-management.component.css'
})
export class BookingManagementComponent implements OnInit {
  salonId: string = '';
  bookings: any[] = [];
  loading = true;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private bookingService: BookingService
  ) { }

  ngOnInit(): void {
    this.salonId = this.route.snapshot.paramMap.get('salonId') || '';
    this.loadBookings();
  }

  loadBookings(): void {
    this.bookingService.getBookingsBySalon(this.salonId).subscribe({
      next: (data) => {
        this.bookings = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des réservations';
        this.loading = false;
        console.error(err);
      }
    });
  }

  getStatusLabel(status: number): string {
    const statusMap: { [key: number]: string } = {
      0: 'En attente',
      1: 'Confirmée',
      2: 'Terminée',
      3: 'Annulée'
    };
    return statusMap[status] || 'Inconnu';
  }

  getStatusClass(status: number): string {
    const statusMap: { [key: number]: string } = {
      0: 'pending',
      1: 'confirmed',
      2: 'completed',
      3: 'cancelled'
    };
    return statusMap[status] || '';
  }

  confirmBooking(id: string): void {
    if (confirm('Confirmer cette réservation ?')) {
      this.bookingService.confirmBooking(id).subscribe({
        next: () => {
          this.loadBookings();
        },
        error: (err) => console.error(err)
      });
    }
  }

  cancelBooking(id: string): void {
    if (confirm('Annuler cette réservation ?')) {
      this.bookingService.cancelBooking(id).subscribe({
        next: () => {
          this.loadBookings();
        },
        error: (err) => console.error(err)
      });
    }
  }

  completeBooking(id: string): void {
    if (confirm('Marquer cette réservation comme terminée ?')) {
      this.bookingService.completeBooking(id).subscribe({
        next: () => {
          this.loadBookings();
        },
        error: (err) => console.error(err)
      });
    }
  }
}