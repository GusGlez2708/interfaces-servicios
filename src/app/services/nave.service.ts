import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NaveImperial } from '../interfaces/nave.interface';
import { environment } from '../../environments/environment';
// Asume que AuthService existe y provee el token
// import { AuthService } from './auth.service'; 

@Injectable({ providedIn: 'root' })
export class NaveService {
  private apiUrl = `${environment.apiUrl}/naves`;

  constructor(private http: HttpClient/*, private authService: AuthService*/) { }

  private getAuthHeaders(): HttpHeaders {
    // const token = this.authService.getToken();
    // Placeholder: Reemplaza con tu lógica de token
    const token = localStorage.getItem('token'); 
    return new HttpHeaders({ 'Authorization': `Bearer ${token}` });
  }

  obtenerNaves(): Observable<NaveImperial[]> {
    return this.http.get<NaveImperial[]>(this.apiUrl, { headers: this.getAuthHeaders() });
  }
  crearNave(nave: Omit<NaveImperial, 'id'>): Observable<NaveImperial> {
    return this.http.post<NaveImperial>(this.apiUrl, nave, { headers: this.getAuthHeaders() });
  }
  actualizarNave(id: number, nave: Partial<NaveImperial>): Observable<NaveImperial> {
    return this.http.put<NaveImperial>(`${this.apiUrl}/${id}`, nave, { headers: this.getAuthHeaders() });
  }
  eliminarNave(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() });
  }
}
