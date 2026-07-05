// src/app/services/booking.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private API_URL = 'http://localhost:5001/api';

  constructor(private http: HttpClient, private authService: AuthService) { }

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // 🔍 Récupérer les créneaux disponibles (public)
  getAvailableSlots(salonId: string, date: string, serviceId: string, employeeId?: string): Observable<any> {
    let params = new HttpParams()
      .set('salonId', salonId)
      .set('date', date)
      .set('serviceId', serviceId);
    
    if (employeeId) {
      params = params.set('employeeId', employeeId);
    }

    return this.http.get(`${this.API_URL}/bookings/available-slots`, { params });
  }

  // ➕ Créer une réservation (authentifié)
  createBooking(booking: any): Observable<any> {
    return this.http.post(`${this.API_URL}/bookings`, booking, { headers: this.getHeaders() });
  }

  // 📋 Récupérer les réservations d'un salon (authentifié)
 getBookingsBySalon(salonId: string): Observable<any> {
  console.log('📡 Appel API :', `${this.API_URL}/bookings/salon/${salonId}`);
  return this.http.get(`${this.API_URL}/bookings/salon/${salonId}`);
}

  // 📋 Récupérer une réservation par ID (authentifié)
  getBookingById(id: string): Observable<any> {
    return this.http.get(`${this.API_URL}/bookings/${id}`, { headers: this.getHeaders() });
  }

  // 📋 Récupérer les réservations par téléphone client (public)
  getBookingsByClientPhone(phone: string): Observable<any> {
    return this.http.get(`${this.API_URL}/bookings/client/${phone}`);
  }

  // ✅ Confirmer une réservation (authentifié)
  confirmBooking(id: string): Observable<any> {
    return this.http.patch(`${this.API_URL}/bookings/${id}/confirm`, {}, { headers: this.getHeaders() });
  }

  // ❌ Annuler une réservation (authentifié)
  cancelBooking(id: string): Observable<any> {
    return this.http.patch(`${this.API_URL}/bookings/${id}/cancel`, {}, { headers: this.getHeaders() });
  }

  // ⭐ Terminer une réservation (authentifié)
  completeBooking(id: string): Observable<any> {
    return this.http.patch(`${this.API_URL}/bookings/${id}/complete`, {}, { headers: this.getHeaders() });
  }

  // 🗑️ Supprimer une réservation (authentifié)
  deleteBooking(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/bookings/${id}`, { headers: this.getHeaders() });
  }
}