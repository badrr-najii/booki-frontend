// src/app/services/salon.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class SalonService {
  private API_URL = 'http://localhost:5001/api';

  constructor(private http: HttpClient, private authService: AuthService) { }

  // 🔑 Récupérer les headers avec token
  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // 📋 Récupérer tous les salons (public)
  getAllSalons(): Observable<any> {
  return this.http.get(`${this.API_URL}/salons`);
}
  // 📋 Récupérer les salons du propriétaire (authentifié)
  getMySalons(): Observable<any> {
    return this.http.get(`${this.API_URL}/salons/my`, { headers: this.getHeaders() });
  }

  // 📋 Récupérer un salon par ID (public)
 getSalonById(id: string): Observable<any> {
  return this.http.get(`${this.API_URL}/salons/${id}`);
}

  // ➕ Créer un salon (authentifié)
 createSalon(salon: any): Observable<any> {
    console.log('📡 Appel API :', `${this.API_URL}/salons`);
    console.log('📦 Données :', salon);
    return this.http.post(`${this.API_URL}/salons`, salon);
  }

  // ✏️ Mettre à jour un salon (authentifié)
  updateSalon(id: string, salon: any): Observable<any> {
    return this.http.put(`${this.API_URL}/salons/${id}`, salon, { headers: this.getHeaders() });
  }

  // 🗑️ Supprimer un salon (authentifié)
  deleteSalon(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/salons/${id}`, { headers: this.getHeaders() });
  }

  // 🏷️ Récupérer un salon par slug (public)
  getSalonBySlug(slug: string): Observable<any> {
    return this.http.get(`${this.API_URL}/salons/slug/${slug}`);
  }

   createSalonWithImage(formData: FormData): Observable<any> {
    console.log('📤 Appel createSalonWithImage');
  const token = this.authService.getToken();
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });
  return this.http.post(`${this.API_URL}/salons/with-image`, formData, { headers });
}
}