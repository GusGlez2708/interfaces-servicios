import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Emperador } from '../interfaces/emperador.interface';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class EmperadorService {
  private apiUrl = `${environment.apiUrl}/emperadores`;

  constructor(private http: HttpClient) { }

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token'); 
    return new HttpHeaders({ 'Authorization': `Bearer ${token}` });
  }

  obtenerEmperadores(): Observable<Emperador[]> {
    return this.http.get<Emperador[]>(this.apiUrl, { headers: this.getAuthHeaders() });
  }
  crearEmperador(data: Omit<Emperador, 'id'>): Observable<Emperador> {
    return this.http.post<Emperador>(this.apiUrl, data, { headers: this.getAuthHeaders() });
  }
  actualizarEmperador(id: number, data: Partial<Emperador>): Observable<Emperador> {
    return this.http.put<Emperador>(`${this.apiUrl}/${id}`, data, { headers: this.getAuthHeaders() });
  }
  eliminarEmperador(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() });
  }
}
