
**# INSTRUCCIÓN MAESTRA: Modificar el proyecto Frontend (interfaces-servicios)

Proyecto: Sistema de Gestión de Flota Imperial (Temática Star Wars).

Objetivo: Crear un nuevo módulo CRUD completo en Angular para consumir la API del backend. El sistema debe estar listo para producción, usando variables de entorno para la URL de la API.

## PARTE 2: Frontend (Aplicación Angular)

Arquitectura Base: El proyecto Angular sigue una estructura con src/app/components, src/app/interfaces, y src/app/services.

### 2.1. Configuración de Entorno (¡MUY IMPORTANTE!)

1. Configurar Entornos de Despliegue:

* Archivo: src/environments/environment.ts (para desarrollo)
* Contenido:
  export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'
  };
* Archivo: src/environments/environment.prod.ts (para producción)
* Contenido:
  export const environment = {
  production: true,
  apiUrl: 'https://`<NOMBRE-DE-TU-API-EN-RENDER>`[.onrender.com/api](https://.onrender.com/api)' // Usar un placeholder
  };
* NOTA: Debes reemplazar `<NOMBRE-DE-TU-API-EN-RENDER>` con la URL real una vez desplegada.

### 2.2. Interface (Modelo de Datos)

1. Crear Nueva Interface:

* Archivo: src/app/interfaces/nave.interface.ts
* Contenido:
  export interface NaveImperial {
  id?: number;
  nombre: string;
  clase: string;
  tripulacion: number;
  estado_operativo: 'activo' | 'en_reparacion' | 'destruido';
  createdAt?: string;
  updatedAt?: string;
  }

### 2.3. Servicio (Consumo de API)

1. Crear Nuevo Servicio:

* Archivo: src/app/services/nave.service.ts
* Lógica: Debe usar HttpClient para llamar a la API del backend. Debe importar y usar environment.apiUrl. Debe manejar la autenticación JWT.
* Contenido:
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
  obtenerNavePorId(id: number): Observable`<NaveImperial>` {
  return this.http.get`<NaveImperial>`(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() });
  }

  // POST (Actividad 5.5.1)
  crearNave(nave: Omit<NaveImperial, 'id'>): Observable`<NaveImperial>` {
  return this.http.post`<NaveImperial>`(this.apiUrl, nave, { headers: this.getAuthHeaders() });
  }

  // PUT (Actividad 5.5.1)
  actualizarNave(id: number, nave: Partial`<NaveImperial>`): Observable`<NaveImperial>` {
  return this.http.put`<NaveImperial>`(`${this.apiUrl}/${id}`, nave, { headers: this.getAuthHeaders() });
  }

  // DELETE (Actividad 5.5.1)
  eliminarNave(id: number): Observable`<any>` {
  return this.http.delete`<any>`(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() });
  }
  }
* Nota: Si AuthService no existe, crea un placeholder src/app/services/auth.service.ts que temporalmente retorne un token hardcodeado (para gemini-cli), pero que esté diseñado para ser reemplazado.
  // Contenido para src/app/services/auth.service.ts (si no existe)
  import { Injectable } from '@angular/core';

  @Injectable({
  providedIn: 'root'
  })
  export class AuthService {
  constructor() { }

  getToken(): string | null {
  // Placeholder: Reemplaza esto con tu lógica real de login
  return 'TU_TOKEN_JWT_AQUI';
  }
  }

### 2.4. Componente (UI y Lógica)

1. Generar Nuevo Componente:

* Nombre: ListaNavesComponent
* Archivos:
* src/app/components/lista-naves/lista-naves.component.ts
* src/app/components/lista-naves/lista-naves.component.html
* src/app/components/lista-naves/lista-naves.component.css

2. Lógica del Componente (.ts):

* Archivo: src/app/components/lista-naves/lista-naves.component.ts
* Contenido:
  import { Component, OnInit, signal } from '@angular/core';
  import { CommonModule } from '@angular/common';
  import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
  import { NaveService } from '../../services/nave.service';
  import { NaveImperial } from '../../interfaces/nave.interface';

  @Component({
  selector: 'app-lista-naves',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './lista-naves.component.html',
  styleUrls: ['./lista-naves.component.css']
  })
  export class ListaNavesComponent implements OnInit {
  naves = signal<NaveImperial[]>([]);
  naveForm: FormGroup;
  errorMsg = signal<string | null>(null);
  successMsg = signal<string | null>(null);

  constructor(
  private naveService: NaveService,
  private fb: FormBuilder
  ) {
  this.naveForm = this.fb.group({
  nombre: ['', [Validators.required, Validators.maxLength(100)]],
  clase: ['', [Validators.required, Validators.maxLength(100)]],
  tripulacion: [0, [Validators.required, Validators.min(0)]],
  estado_operativo: ['activo', Validators.required]
  });
  }

  ngOnInit(): void {
  this.cargarNaves();
  }

  cargarNaves(): void {
  this.naveService.obtenerNaves().subscribe({
  next: (data) => this.naves.set(data),
  error: (err) => this.mostrarError('Error al cargar la flota')
  });
  }

  onCrearNave(): void {
  if (this.naveForm.invalid) {
  this.mostrarError('Formulario inválido');
  return;
  }

  const nuevaNave: Omit<NaveImperial, 'id'> = this.naveForm.value;
  this.naveService.crearNave(nuevaNave).subscribe({
  next: (naveCreada) => {
  this.naves.update(naves => [...naves, naveCreada]);
  this.mostrarExito('Nave registrada en la flota.');
  this.naveForm.reset({ estado_operativo: 'activo' });
  },
  error: (err) => this.mostrarError('Error al crear la nave')
  });
  }

  onActualizarEstado(id: number, estadoActual: NaveImperial['estado_operativo']): void {
  const nuevoEstado = estadoActual === 'activo' ? 'en_reparacion' : 'activo';
  this.naveService.actualizarNave(id, { estado_operativo: nuevoEstado }).subscribe({
  next: (naveActualizada) => {
  this.naves.update(naves =>
  naves.map(n => n.id === id ? naveActualizada : n)
  );
  this.mostrarExito('Estado de la nave actualizado.');
  },
  error: (err) => this.mostrarError('Error al actualizar la nave')
  });
  }

  onEliminarNave(id: number): void {
  // Simula confirmación (ya que window.confirm() no es ideal)
  // En una app real, usarías un modal.
  if (!confirm('¿Estás seguro de que deseas dar de baja esta nave? Esta acción es irreversible.')) {
  return;
  }

  this.naveService.eliminarNave(id).subscribe({
  next: () => {
  this.naves.update(naves => naves.filter(n => n.id !== id));
  this.mostrarExito('Nave dada de baja.');
  },
  error: (err) => this.mostrarError('Error al eliminar la nave')
  });
  }

  mostrarError(msg: string) {
  this.errorMsg.set(msg);
  setTimeout(() => this.errorMsg.set(null), 3000);
  }

  mostrarExito(msg: string) {
  this.successMsg.set(msg);
  setTimeout(() => this.successMsg.set(null), 3000);
  }
  }

3. Vista del Componente (.html):

* Archivo: src/app/components/lista-naves/lista-naves.component.html
* Contenido: Implementa un formulario y una tabla con un tema "imperial".

  <div class="flota-container">
    <h2 class="flota-title">Gestión de Flota Imperial</h2>

  <!-- Mensajes de Estado -->

  @if (errorMsg()) {
  `<div class="msg error">`{{ errorMsg() }}`</div>`
  }
  @if (successMsg()) {
  `<div class="msg success">`{{ successMsg() }}`</div>`
  }

  <!-- Formulario para Crear Nave (POST) -->

  <form [formGroup]="naveForm" (ngSubmit)="onCrearNave()" class="flota-form">
      <h3>Registrar Nueva Unidad</h3>
      <div class="form-grid">
        <input formControlName="nombre" placeholder="Designación (Ej: Devastator)">
        <input formControlName="clase" placeholder="Clase (Ej: Destructor Estelar)">
        <input formControlName="tripulacion" type="number" placeholder="Tripulación">
      </div>
      <button type="submit" [disabled]="naveForm.invalid">Asignar a la Flota (POST)</button>
    </form>

  <!-- Lista de Naves (GET) -->

  <h3 class="flota-subtitle">Hangar Principal</h3>
    <div class="flota-lista">
      @for (nave of naves(); track nave.id) {
        <div class="nave-card" [class.reparacion]="nave.estado_operativo === 'en_reparacion'">
          <div class="nave-info">
            <strong>{{ nave.nombre }}</strong>
            <small>{{ nave.clase }} | Tripulación: {{ nave.tripulacion }}</small>
          </div>
          <div class="nave-estado">
            <span class="status-dot" [ngClass]="nave.estado_operativo"></span>
            {{ nave.estado_operativo }}
          </div>
          <div class="nave-acciones">
            <!-- Botón de Actualizar (PUT) -->
            <button (click)="onActualizarEstado(nave.id!, nave.estado_operativo)" class="btn-put">
              {{ nave.estado_operativo === 'activo' ? 'Reparar (PUT)' : 'Activar (PUT)' }}
            </button>
            <!-- Botón de Eliminar (DELETE) -->
            <button (click)="onEliminarNave(nave.id!)" class="btn-delete">
              Destruir (DELETE)
            </button>
          </div>
        </div>
      } @empty {
        <p>El hangar está vacío. No hay naves en la flota.</p>
      }
    </div>
  </div>

4. Estilos del Componente (.css):

* Archivo: src/app/components/lista-naves/lista-naves.component.css
* Contenido: Estilos con temática oscura e "imperial".
  :host {
  display: block;
  font-family: 'Arial', sans-serif;
  background-color: #1a1a1a;
  color: #e0e0e0;
  padding: 20px;
  border-radius: 8px;
  max-width: 900px;
  margin: 20px auto;
  border: 1px solid #444;
  }

  .flota-title {
  color: #ffffff;
  border-bottom: 2px solid #e53935; /* Rojo Imperial */
  padding-bottom: 10px;
  text-align: center;
  font-size: 1.8rem;
  }

  .flota-subtitle {
  color: #ccc;
  border-bottom: 1px solid #555;
  padding-bottom: 5px;
  margin-top: 30px;
  }

  /* Formulario */
  .flota-form {
  background-color: #222;
  padding: 20px;
  border-radius: 5px;
  margin-bottom: 30px;
  }
  .form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 15px;
  margin-bottom: 15px;
  }
  .flota-form input {
  width: 100%;
  padding: 10px;
  background-color: #333;
  border: 1px solid #555;
  color: #fff;
  border-radius: 4px;
  box-sizing: border-box; /* Importante para padding */
  }
  .flota-form button {
  background-color: #4CAF50;
  color: white;
  padding: 10px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  }
  .flota-form button:disabled {
  background-color: #555;
  cursor: not-allowed;
  }

  /* Lista de Naves */
  .nave-card {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 15px;
  align-items: center;
  background-color: #2a2a2a;
  padding: 15px;
  border-radius: 5px;
  margin-bottom: 10px;
  border-left: 5px solid #444;
  }
  .nave-card.reparacion {
  border-left-color: #fdd835; /* Amarillo */
  }

  .nave-info {
  display: flex;
  flex-direction: column;
  }
  .nave-info strong {
  font-size: 1.1rem;
  color: #fff;
  }
  .nave-info small {
  color: #aaa;
  }

  .nave-estado {
  display: flex;
  align-items: center;
  gap: 8px;
  }
  .status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  }
  .status-dot.activo { background-color: #4CAF50; }
  .status-dot.en_reparacion { background-color: #fdd835; }
  .status-dot.destruido { background-color: #e53935; }

  .nave-acciones {
  display: flex;
  gap: 10px;
  }
  .nave-acciones button {
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  }
  .btn-put {
  background-color: #2196F3; /* Azul */
  color: white;
  }
  .btn-delete {
  background-color: #e53935; /* Rojo Imperial */
  color: white;
  }

  /* Mensajes */
  .msg {
  padding: 15px;
  margin-bottom: 20px;
  border-radius: 5px;
  text-align: center;
  font-weight: bold;
  }
  .msg.error { background-color: #e53935; color: white; }
  .msg.success { background-color: #4CAF50; color: white; }

### 2.5. Actualizaciones de Ruteo y Navegación

1. Actualizar Rutas Principales:

* Archivo: src/app/app.routes.ts
* Acción: Importa el nuevo ListaNavesComponent y añádelo a las rutas.
* Código a agregar:
  import { ListaNavesComponent } from './components/lista-naves/lista-naves.component';

  export const routes: Routes = [
  // ... (tus otras rutas como login, categorias, etc.)
  { path: 'flota-imperial', component: ListaNavesComponent },
  // ... (ruta wildcard al final)
  ];

2. Actualizar Navegación Principal:

* Archivo: src/app/app.html (o tu componente de layout principal, ej: app.component.html o app.component.html)
* Acción: Añade un enlace a la nueva ruta en la barra de navegación.
* Código a agregar:
  <nav>
    <!-- ... (tus otros enlaces) ... -->
    <a routerLink="/flota-imperial" routerLinkActive="active">Flota Imperial</a>
  </nav>
  <router-outlet></router-outlet>

**
