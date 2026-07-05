// src/app/pages/payment-success/payment-success.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="payment-success" style="text-align: center; padding: 60px 20px; max-width: 600px; margin: 0 auto;">
      <div style="font-size: 64px; margin-bottom: 20px;">✅</div>
      <h1 style="color: #1f2937; font-size: 32px; margin-bottom: 10px;">Paiement réussi !</h1>
      <p style="color: #4b5563; font-size: 18px; margin-bottom: 30px;">
        Votre réservation a été payée avec succès.
      </p>
      <div style="background: #f8fafc; padding: 20px; border-radius: 12px; margin-bottom: 30px; text-align: left;">
        <p><strong>📋 Référence :</strong> {{ bookingId }}</p>
        <p><strong>📅 Date :</strong> {{ currentDate }}</p>
        <p><strong>💳 Statut :</strong> <span style="color: #22c55e; font-weight: 600;">Payé ✅</span></p>
      </div>
      <div style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap;">
        <a routerLink="/" class="btn btn-primary" style="padding: 12px 30px; background: #2563eb; color: white; border-radius: 8px; text-decoration: none;">
          🏠 Retour à l'accueil
        </a>
        <a routerLink="/dashboard" class="btn btn-secondary" style="padding: 12px 30px; background: #e5e7eb; color: #1f2937; border-radius: 8px; text-decoration: none;">
          📊 Mes réservations
        </a>
      </div>
    </div>
  `,
  styles: [`
    .btn-primary:hover {
      background: #1d4ed8;
    }
    .btn-secondary:hover {
      background: #d1d5db;
    }
  `]
})
export class PaymentSuccessComponent implements OnInit {
  bookingId: string = '';
  currentDate: string = '';

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.bookingId = this.route.snapshot.queryParamMap.get('bookingId') || 'N/A';
    this.currentDate = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    console.log('📦 Booking ID payé:', this.bookingId);
  }
}