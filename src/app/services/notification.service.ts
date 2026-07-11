// src/app/services/notification.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private API_URL = 'http://localhost:5001/api';

  constructor(private http: HttpClient) { }

  getNotifications(): Observable<any> {
    return this.http.get(`${this.API_URL}/notifications`);
  }

  getUnreadNotifications(): Observable<any> {
    return this.http.get(`${this.API_URL}/notifications/unread`);
  }

  markAsRead(id: string): Observable<any> {
    return this.http.patch(`${this.API_URL}/notifications/${id}/read`, {});
  }

  markAllAsRead(): Observable<any> {
    return this.http.patch(`${this.API_URL}/notifications/read-all`, {});
  }

  deleteNotification(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/notifications/${id}`);
  }
}