// src/app/services/subscription.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
  private API_URL = 'http://localhost:5001/api';

  constructor(private http: HttpClient) { }

  // 📋 Récupérer les plans disponibles
  getPlans(): Observable<any> {
    return this.http.get(`${this.API_URL}/subscriptions/plans`);
  }

  // 📋 Récupérer l'abonnement actuel d'un salon
  getCurrentSubscription(salonId: string): Observable<any> {
    return this.http.get(`${this.API_URL}/subscriptions/salon/${salonId}/current`);
  }

  // ➕ Créer un abonnement
  createSubscription(data: any): Observable<any> {
    return this.http.post(`${this.API_URL}/subscriptions`, data);
  }

  // ⬆️ Mettre à niveau le plan
  upgradePlan(salonId: string, plan: string): Observable<any> {
  // ✅ Utiliser "Plan" avec une majuscule pour correspondre au DTO backend
  const body = { plan: plan.trim() };
  console.log('📤 Upgrade request:', body);
  return this.http.patch(`${this.API_URL}/subscriptions/salon/${salonId}/upgrade`, body);
}

  // ❌ Annuler l'abonnement
  cancelSubscription(salonId: string): Observable<any> {
    return this.http.patch(`${this.API_URL}/subscriptions/salon/${salonId}/cancel`, {});
  }

  // ✅ Vérifier les limites
  getLimits(salonId: string): Observable<any> {
    return this.http.get(`${this.API_URL}/subscriptions/salon/${salonId}/limits`);
  }

  
}