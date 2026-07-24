// src/app/services/notification.service.ts
import { Injectable } from '@angular/core';
import { HttpClient,HttpHeaders  } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service'; 

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private API_URL = 'http://localhost:5001/api';

  constructor(private http: HttpClient, private authService: AuthService) { }

   private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  getNotifications(): Observable<any> {
    return this.http.get(`${this.API_URL}/notifications`,{ headers: this.getHeaders() });
  }

  getUnreadNotifications(): Observable<any> {
    return this.http.get(`${this.API_URL}/notifications/unread`, { headers: this.getHeaders() });
  }

  markAsRead(id: string): Observable<any> {
    return this.http.patch(`${this.API_URL}/notifications/${id}/read`, {}, { headers: this.getHeaders() });
  }

  markAllAsRead(): Observable<any> {
    return this.http.patch(`${this.API_URL}/notifications/read-all`, {}, { headers: this.getHeaders() });
  }

  deleteNotification(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/notifications/${id}`, { headers: this.getHeaders() });
  }

   sendTestNotification(): Observable<any> {
    return this.http.post(`${this.API_URL}/notifications/test`, {}, { headers: this.getHeaders() });
  }
}