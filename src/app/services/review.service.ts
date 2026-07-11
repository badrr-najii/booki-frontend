// src/app/services/review.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private API_URL = 'http://localhost:5001/api';

  constructor(private http: HttpClient) { }

  // 📋 Récupérer les avis d'un salon
  getReviewsBySalon(salonId: string): Observable<any> {
    return this.http.get(`${this.API_URL}/reviews/salon/${salonId}`);
  }

  // 📋 Récupérer un avis par ID
  getReviewById(id: string): Observable<any> {
    return this.http.get(`${this.API_URL}/reviews/${id}`);
  }

  // ➕ Créer un avis
  createReview(review: any): Observable<any> {
    return this.http.post(`${this.API_URL}/reviews`, review);
  }

  // ✏️ Mettre à jour un avis
  updateReview(id: string, review: any): Observable<any> {
    return this.http.put(`${this.API_URL}/reviews/${id}`, review);
  }

  // 🗑️ Supprimer un avis
  deleteReview(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/reviews/${id}`);
  }

  // ✅ Approuver un avis (Admin/Owner)
  approveReview(id: string): Observable<any> {
    return this.http.patch(`${this.API_URL}/reviews/${id}/approve`, {});
  }

  // 💬 Répondre à un avis (Owner)
  respondToReview(id: string, response: string): Observable<any> {
    return this.http.patch(`${this.API_URL}/reviews/${id}/respond`, { response });
  }

  // 📊 Récupérer les statistiques des avis
  getReviewStats(salonId: string): Observable<any> {
    return this.http.get(`${this.API_URL}/reviews/salon/${salonId}/stats`);
  }
}