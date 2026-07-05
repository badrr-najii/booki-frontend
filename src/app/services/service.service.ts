// src/app/services/service.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ServiceService {
  private API_URL = 'http://localhost:5001/api';

  constructor(private http: HttpClient, private authService: AuthService) { }

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // ➕ Créer un service (authentifié)
  createService(service: any): Observable<any> {
    return this.http.post(`${this.API_URL}/services`, service, { headers: this.getHeaders() });
  }

  // 📋 Récupérer les services d'un salon (public)
  getServicesBySalon(salonId: string): Observable<any> {
  return this.http.get(`${this.API_URL}/services/salon/${salonId}`);
}

  // 📋 Récupérer un service par ID (public)
  getServiceById(id: string): Observable<any> {
    return this.http.get(`${this.API_URL}/services/${id}`);
  }

  // ✏️ Mettre à jour un service (authentifié)
  updateService(id: string, service: any): Observable<any> {
    return this.http.put(`${this.API_URL}/services/${id}`, service, { headers: this.getHeaders() });
  }

  // 🗑️ Supprimer un service (authentifié)
  deleteService(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/services/${id}`, { headers: this.getHeaders() });
  }
}