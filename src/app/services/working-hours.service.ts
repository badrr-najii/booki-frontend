// src/app/services/working-hours.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class WorkingHoursService {
  private API_URL = 'http://localhost:5001/api';

  constructor(private http: HttpClient, private authService: AuthService) { }

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // ➕ Créer des horaires (authentifié)
  createWorkingHours(hours: any): Observable<any> {
    return this.http.post(`${this.API_URL}/workinghours`, hours, { headers: this.getHeaders() });
  }

  // 📋 Récupérer les horaires d'un salon (public)
  getWorkingHoursBySalon(salonId: string): Observable<any> {
  return this.http.get(`${this.API_URL}/workinghours/salon/${salonId}`);
}

  // 🔍 Vérifier si un salon est ouvert (public)
  isSalonOpen(salonId: string, dateTime?: string): Observable<any> {
    let url = `${this.API_URL}/workinghours/salon/${salonId}/isopen`;
    if (dateTime) {
      url += `?dateTime=${encodeURIComponent(dateTime)}`;
    }
    return this.http.get(url);
  }

  // 🔍 Récupérer le prochain créneau disponible (public)
  getNextAvailableSlot(salonId: string, dateTime?: string): Observable<any> {
    let url = `${this.API_URL}/workinghours/salon/${salonId}/next-slot`;
    if (dateTime) {
      url += `?dateTime=${encodeURIComponent(dateTime)}`;
    }
    return this.http.get(url);
  }

  // ✏️ Mettre à jour des horaires (authentifié)
  updateWorkingHours(id: string, hours: any): Observable<any> {
    return this.http.put(`${this.API_URL}/workinghours/${id}`, hours, { headers: this.getHeaders() });
  }

  // 🗑️ Supprimer des horaires (authentifié)
  deleteWorkingHours(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/workinghours/${id}`, { headers: this.getHeaders() });
  }
}