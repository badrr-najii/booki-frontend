// src/app/services/contact.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private API_URL = 'http://localhost:5001/api';

  constructor(private http: HttpClient) { }

  sendMessage(data: { name: string, email: string, message: string }): Observable<any> {
    return this.http.post(`${this.API_URL}/contact`, data);
  }
}