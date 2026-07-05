// src/app/pages/booking/booking.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { BookingService } from '../../services/booking.service';
import { SalonService } from '../../services/salon.service';
import { ServiceService } from '../../services/service.service';
import { EmployeeService } from '../../services/employee.service';
import { StripeService } from '../../services/stripe.service';  // ✅ AJOUTER

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.css'
})
export class BookingComponent implements OnInit {
  salonId: string = '';
  salon: any = null;
  services: any[] = [];
  employees: any[] = [];
  selectedService: any = null;
  selectedEmployee: any = null;
  selectedDate: string = '';
  selectedTime: string = '';
  availableSlots: any[] = [];
  clientName: string = '';
  clientPhone: string = '';
  clientEmail: string = '';
  notes: string = '';
  loading = false;
  error = '';
  success = '';
  step = 1;
  today: string = '';
  createdBookingId: string = '';  // ✅ AJOUTER POUR STOCKER L'ID DE LA RÉSERVATION

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookingService: BookingService,
    private salonService: SalonService,
    private serviceService: ServiceService,
    private employeeService: EmployeeService,
    private stripeService: StripeService  // ✅ AJOUTER
  ) {}

  ngOnInit(): void {
    const now = new Date();
    this.today = now.toISOString().split('T')[0];
    
    this.salonId = this.route.snapshot.paramMap.get('id') || '';
    const serviceId = this.route.snapshot.queryParamMap.get('service');
    
    this.loadSalonInfo();
    if (serviceId) {
      this.serviceService.getServiceById(serviceId).subscribe({
        next: (data) => {
          this.selectedService = data;
          this.step = 2;
        },
        error: (err) => console.error(err)
      });
    }
  }

  loadSalonInfo(): void {
    this.salonService.getSalonById(this.salonId).subscribe({
      next: (data) => {
        this.salon = data;
      },
      error: (err) => console.error(err)
    });

    this.serviceService.getServicesBySalon(this.salonId).subscribe({
      next: (data) => {
        this.services = data;
      },
      error: (err) => console.error(err)
    });

    this.employeeService.getEmployeesBySalon(this.salonId).subscribe({
      next: (data) => {
        this.employees = data;
      },
      error: (err) => console.error(err)
    });
  }

  selectService(service: any): void {
    this.selectedService = service;
    this.step = 2;
  }

  loadAvailableSlots(): void {
    if (!this.selectedDate || !this.selectedService) {
      this.error = 'Veuillez sélectionner une date et un service';
      return;
    }

    this.loading = true;
    this.availableSlots = [];
    this.selectedTime = '';

    this.bookingService.getAvailableSlots(
      this.salonId,
      this.selectedDate,
      this.selectedService.id,
      this.selectedEmployee?.id
    ).subscribe({
      next: (data) => {
        console.log('✅ Créneaux disponibles :', data);
        this.availableSlots = data;
        this.loading = false;
        
        if (this.availableSlots.length === 0) {
          this.error = 'Aucun créneau disponible pour cette date';
        } else {
          this.error = '';
        }
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des créneaux';
        this.loading = false;
        console.error('❌ Erreur créneaux :', err);
      }
    });
  }

  selectTime(slot: any): void {
    this.selectedTime = slot.startTime;
    this.step = 3;
  }

  submitBooking(): void {
    // Vérifier que l'heure est sélectionnée
    if (!this.selectedTime) {
      this.error = 'Veuillez sélectionner une heure';
      this.step = 2;
      return;
    }

    if (!this.clientName || !this.clientPhone || !this.selectedDate) {
      this.error = 'Veuillez remplir tous les champs';
      return;
    }

    this.loading = true;
    this.error = '';
    
    const booking = {
      salonId: this.salonId,
      serviceId: this.selectedService.id,
      employeeId: this.selectedEmployee?.id || null,
      bookingDate: this.selectedDate,
      startTime: this.selectedTime,
      clientName: this.clientName,
      clientPhone: this.clientPhone,
      clientEmail: this.clientEmail || '',
      notes: this.notes || ''
    };

    this.bookingService.createBooking(booking).subscribe({
      next: (response) => {
        this.loading = false;
        this.success = '✅ Réservation créée avec succès !';
        this.createdBookingId = response.id;  // ✅ STOCKER L'ID
        this.step = 4;
        console.log('Booking created:', response);
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Erreur lors de la création de la réservation';
        console.error(err);
      }
    });
  }

  // ✅ MÉTHODE DE PAIEMENT STRIPE
  async payWithStripe(): Promise<void> {
    if (!this.createdBookingId) {
      console.error('❌ Aucune réservation à payer');
      this.error = 'Aucune réservation à payer. Veuillez réessayer.';
      return;
    }

    try {
      await this.stripeService.redirectToCheckout(
        this.createdBookingId,
        this.selectedService?.price || 0,
        this.selectedService?.name || 'Service'
      );
    } catch (error) {
      console.error('❌ Erreur de paiement:', error);
      this.error = 'Erreur lors du paiement. Veuillez réessayer.';
    }
  }

  resetBooking(): void {
    this.step = 1;
    this.selectedService = null;
    this.selectedEmployee = null;
    this.selectedDate = '';
    this.selectedTime = '';
    this.availableSlots = [];
    this.clientName = '';
    this.clientPhone = '';
    this.clientEmail = '';
    this.notes = '';
    this.error = '';
    this.success = '';
    this.createdBookingId = '';  // ✅ RÉINITIALISER
  }

  goToStep(step: number): void {
    this.step = step;
  }
}