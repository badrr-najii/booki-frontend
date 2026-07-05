// src/app/services/stripe.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StripeService {
  private API_URL = 'http://localhost:5001/api';

  constructor(private http: HttpClient) {}

  createPayment(bookingId: string, amount: number, serviceName: string): Observable<any> {
    const payload = {
      bookingId: bookingId,
      amount: amount,
      serviceName: serviceName
    };
    console.log('📤 Envoi paiement Stripe:', payload);
    return this.http.post(`${this.API_URL}/Stripe/create-payment`, payload);
  }

  async redirectToCheckout(bookingId: string, amount: number, serviceName: string): Promise<void> {
    try {
      const response = await this.createPayment(bookingId, amount, serviceName).toPromise();
      console.log('✅ Réponse Stripe:', response);
      
      if (response && response.url) {
        window.location.href = response.url;
      } else {
        console.error('❌ Pas d\'URL de paiement reçue');
      }
    } catch (error) {
      console.error('❌ Erreur de paiement:', error);
      throw error;
    }
  }
}