import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Estado } from '../interfaces/estado.interface';

@Injectable({
  providedIn: 'root'
})
export class EstadoService {

  private apiUrl = 'http://localhost:3000/api/states';

  private options = {
    headers: {
      "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c3VhcmlvIjp7ImlkIjoxLCJwZXJmaWxfaWQiOjEsIm5vbWJyZSI6IkFkbWluaXN0cmFkb3IiLCJhcGVsbGlkb3MiOiJHZW5lcmFsIiwibmljayI6IkFkbWluIn0sImlhdCI6MTc2MjQ1MTQyNiwiZXhwIjoxNzYyNTM3ODI2fQ.B3ON8lcaqcQykzzfp38IQMCirJGQwChzR1nliM2ddjk"
    }
  }

  constructor(private http: HttpClient) { }

  obtenerEstados(): Observable<Estado[]> {
    return this.http.get<Estado[]>(this.apiUrl);
  }

    crearEstado(estado: Partial<Estado>): Observable<Estado> {

      return this.http.post<Estado>(this.apiUrl, estado, this.options)

    }

  

    actualizarEstado(id: string, estado: Partial<Estado>): Observable<Estado> {

      return this.http.put<Estado>(this.apiUrl + '/' + id, estado, this.options)

    }

  

    eliminarEstado(id: string): Observable<any> {

      return this.http.delete<any>(this.apiUrl + '/' + id, this.options)

    }
}
