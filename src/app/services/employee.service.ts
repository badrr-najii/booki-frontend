// src/app/services/employee.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private API_URL = 'http://localhost:5001/api';

  constructor(private http: HttpClient, private authService: AuthService) { }

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // ➕ Créer un employé (authentifié)
  createEmployee(employee: any): Observable<any> {
    return this.http.post(`${this.API_URL}/employees`, employee, { headers: this.getHeaders() });
  }

  // 📋 Récupérer les employés d'un salon (public)
  getEmployeesBySalon(salonId: string): Observable<any> {
  return this.http.get(`${this.API_URL}/employees/salon/${salonId}`);
}

  // 📋 Récupérer un employé par ID (public)
  getEmployeeById(id: string): Observable<any> {
    return this.http.get(`${this.API_URL}/employees/${id}`);
  }

  // ✏️ Mettre à jour un employé (authentifié)
  updateEmployee(id: string, employee: any): Observable<any> {
    return this.http.put(`${this.API_URL}/employees/${id}`, employee, { headers: this.getHeaders() });
  }

  // 🗑️ Supprimer un employé (authentifié)
  deleteEmployee(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/employees/${id}`, { headers: this.getHeaders() });
  }
}