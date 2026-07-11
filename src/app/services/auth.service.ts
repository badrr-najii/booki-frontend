// src/app/services/auth.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private API_URL = 'http://localhost:5001/api';
  private TOKEN_KEY = 'booki_token';
  private http = inject(HttpClient);

  register(user: any): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/register`, user);
  }

  login(email: string, password: string): Observable<any> {
  return this.http.post(`${this.API_URL}/auth/login`, { email, password })
    .pipe(
      tap((response: any) => {
        console.log('🔑 Réponse login :', response);
        
        // ✅ Vérifier si le token est dans 'accessToken' ou 'token'
        const token = response.accessToken || response.token;
        
        if (token) {
          console.log('✅ Token trouvé:', token);
          this.setToken(token);
          
          // ✅ Stocker aussi le refreshToken si présent
          if (response.refreshToken) {
            localStorage.setItem('booki_refresh_token', response.refreshToken);
          }
        } else {
          console.log('❌ Pas de token dans la réponse');
        }
      })
    );
}

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  // ✅ Correction : pas de super, on utilise directement localStorage
  getToken(): string | null {
  if (typeof localStorage !== 'undefined') {
    const token = localStorage.getItem(this.TOKEN_KEY);
    console.log('🔑 Token récupéré:', token ? 'OUI' : 'NON');
    return token;
  }
  return null;
}

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // ✅ Récupérer le nom complet depuis le token
 // src/app/services/auth.service.ts

getNameFromToken(): string | null {
  const token = this.getToken();
  if (!token) {
    console.log('❌ Aucun token trouvé');
    return null;
  }
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    
    console.log('🔍 PAYLOAD COMPLET :', JSON.stringify(payload, null, 2));
    
    // ✅ AJOUTER TOUS LES CHAMPS POSSIBLES
    const name = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
                 payload['name'] ||
                 payload['unique_name'] ||
                 payload['FullName'] ||
                 payload['fullName'] ||
                 payload['given_name'] ||
                 payload['family_name'] ||
                 payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
                 null;
    
    console.log('👤 Nom extrait :', name);
    return name;
  } catch (error) {
    console.error('❌ Erreur de décodage du token :', error);
    return null;
  }
}

// ✅ Récupérer l'ID utilisateur depuis le token
getUserIdFromToken(): string | null {
  const token = this.getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ||
           payload['nameid'] ||
           null;
  } catch {
    return null;
  }
}

  // ✅ Récupérer l'email depuis le token
  getEmailFromToken(): string | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ||
             payload['email'] ||
             payload['Email'] ||
             null;
    } catch {
      return null;
    }
  }

  // ✅ Récupérer le rôle depuis le token
  getRoleFromToken(): string | null {
  const token = this.getToken();
  if (!token) {
    console.log('❌ Aucun token trouvé');
    return null;
  }
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    console.log('🔍 PAYLOAD:', payload);
    
    // ✅ Chercher le rôle dans tous les champs possibles
    const role = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
                 payload['role'] ||
                 payload['Role'] ||
                 null;
    
    console.log('👤 Rôle extrait:', role);
    return role;
  } catch (error) {
    console.error('❌ Erreur de décodage du token:', error);
    return null;
  }
}

 // ✅ FORGOT PASSWORD
  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/forgot-password`, { email });
  }
  

   // ✅ RESET PASSWORD (UNIQUE)
  resetPassword(data: { 
    email: string, 
    token: string, 
    newPassword: string, 
    confirmPassword: string 
  }): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/reset-password`, data);
  }

  // ✅ CONFIRM EMAIL (UNIQUE)
  confirmEmail(email: string, token: string): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/confirm-email`, { email, token });
  }

  // ✅ RESEND CONFIRMATION (UNIQUE)
  resendConfirmation(email: string): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/resend-confirmation`, { email });
  }
  

  // ✅ CHANGE PASSWORD
  changePassword(data: { 
    currentPassword: string, 
    newPassword: string, 
    confirmPassword: string 
  }): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/change-password`, data);
  }

  getRole(): string | null {
  const token = this.getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    
    // Essayer plusieurs champs possibles
    const role = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
                 payload['role'] ||
                 payload['Role'] ||
                 payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/role'] ||
                 null;
    
    console.log('👤 Rôle extrait :', role);
    return role;
  } catch {
    return null;
  }
}


}