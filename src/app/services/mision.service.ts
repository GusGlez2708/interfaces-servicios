import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Mision } from '../interfaces/mision.interface';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class MisionService {
  private apiUrl = `${environment.apiUrl}/misiones`;

  constructor(private http: HttpClient) { }

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token'); 
    return new HttpHeaders({ 'Authorization': `Bearer ${token}` });
  }

  obtenerMisiones(): Observable<Mision[]> {
    return this.http.get<Mision[]>(this.apiUrl, { headers: this.getAuthHeaders() });
  }
  crearMision(data: Omit<Mision, 'id'>): Observable<Mision> {
    return this.http.post<Mision>(this.apiUrl, data, { headers: this.getAuthHeaders() });
  }
  actualizarMision(id: number, data: Partial<Mision>): Observable<Mision> {
    return this.http.put<Mision>(`${this.apiUrl}/${id}`, data, { headers: this.getAuthHeaders() });
  }
  eliminarMision(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() });
  }
}
