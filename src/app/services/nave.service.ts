import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NaveImperial } from '../interfaces/nave.interface';
import { environment } from '../../environments/environment';
// Asume que existe un AuthService para obtener el token
import { AuthService } from './auth.service';

@Injectable({
providedIn: 'root'
})
export class NaveService {

private apiUrl = `${environment.apiUrl}/naves`;

constructor(
private http: HttpClient,
private authService: AuthService // Inyecta el AuthService
) { }

private getAuthHeaders(): HttpHeaders {
const token = this.authService.getToken(); // Asume que este método existe
// Si getToken() puede devolver null, maneja ese caso.
// Por simplicidad, asumimos que siempre hay un token al llamar a estas rutas.
return new HttpHeaders({
'Authorization': `Bearer ${token}`
});
}

// GET (Todos) - (Actividad 5.1)
obtenerNaves(): Observable<NaveImperial[]> {
return this.http.get<NaveImperial[]>(this.apiUrl, { headers: this.getAuthHeaders() });
}

// GET (Por ID)
obtenerNavePorId(id: number): Observable<NaveImperial> {
return this.http.get<NaveImperial>(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() });
}

// POST (Actividad 5.5.1)
crearNave(nave: Omit<NaveImperial, 'id'>): Observable<NaveImperial> {
return this.http.post<NaveImperial>(this.apiUrl, nave, { headers: this.getAuthHeaders() });
}

// PUT (Actividad 5.5.1)
actualizarNave(id: number, nave: Partial<NaveImperial>): Observable<NaveImperial> {
return this.http.put<NaveImperial>(`${this.apiUrl}/${id}`, nave, { headers: this.getAuthHeaders() });
}

// DELETE (Actividad 5.5.1)
eliminarNave(id: number): Observable<any> {
return this.http.delete<any>(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() });
}
}