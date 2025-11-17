# INSTRUCCIÓN MAESTRA: Reconstrucción Imperial del Frontend

**Objetivo:** Eliminar toda la lógica de "ApiNews" (Categorías, Noticias, Estados) y REEMPLAZARLA con tres nuevos módulos CRUD para `NavesImperiales`, `Emperadores`, y `Misiones`.

### 1. ELIMINAR MÓDULOS OBSOLETOS

**Acción:** Elimina los siguientes archivos y carpetas del proyecto.

* **Componentes:**
  * `src/app/components/lista-categories/` (borrar carpeta completa)
  * `src/app/components/lista-estados/` (borrar carpeta completa)
  * `src/app/components/lista-news/` (borrar carpeta completa)
* **Services:**
  * `src/app/services/categories.service.ts`
  * `src/app/services/categories.spec.ts`
  * `src/app/services/categories.ts` (si existe)
  * `src/app/services/estado.service.ts`
  * `src/app/services/news.service.ts`
  * `src/app/services/news.spec.ts`
  * `src/app/services/news.ts` (si existe)
* **Interfaces:**
  * `src/app/interfaces/category.interface.ts`
  * `src/app/interfaces/estado.interface.ts`
  * `src/app/interfaces/new.interface.ts`

### 2. CONSTRUIR NUEVOS MÓDULOS IMPERIALES

**Módulo 1: Naves Imperiales (Crear/Reparar)**

1. **Interface (`src/app/interfaces/nave.interface.ts`):**
   * **Acción:** Crear archivo.
   * **Contenido:**
     ```
     export interface NaveImperial {
       id?: number;
       nombre: string;
       clase: string;
       tripulacion: number;
       estado_operativo: 'activo' | 'en_reparacion' | 'destruido';
       createdAt?: string;
       updatedAt?: string;
     }

     ```
2. **Servicio (`src/app/services/nave.service.ts`):**
   * **Acción:** Crear archivo.
   * **Contenido:**
     ```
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

     ```
3. **Componente (`src/app/components/lista-naves/`):**
   * **Acción:** Crear carpeta y archivos `lista-naves.component.ts`, `...html`, y `...css`.
   * **`lista-naves.component.ts`:**
     ```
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
       editMode = signal(false);
       currentNaveId = signal<number | null>(null);
       errorMsg = signal<string | null>(null);

       constructor(private naveService: NaveService, private fb: FormBuilder) {
         this.naveForm = this.fb.group({
           nombre: ['', Validators.required],
           clase: ['', Validators.required],
           tripulacion: [0, [Validators.required, Validators.min(1)]],
           estado_operativo: ['activo', Validators.required]
         });
       }

       ngOnInit(): void { this.cargarNaves(); }

       cargarNaves(): void {
         this.naveService.obtenerNaves().subscribe({
           next: (data) => this.naves.set(data),
           error: (err) => this.mostrarError('Error al cargar la flota')
         });
       }

       onFormSubmit(): void {
         if (this.naveForm.invalid) return;
         if (this.editMode() && this.currentNaveId()) {
           this.naveService.actualizarNave(this.currentNaveId()!, this.naveForm.value).subscribe(() => {
             this.cargarNaves();
             this.resetForm();
           });
         } else {
           this.naveService.crearNave(this.naveForm.value).subscribe(() => {
             this.cargarNaves();
             this.resetForm();
           });
         }
       }

       onEdit(nave: NaveImperial): void {
         this.editMode.set(true);
         this.currentNaveId.set(nave.id!);
         this.naveForm.patchValue(nave);
       }

       onDelete(id: number): void {
         if (confirm('¿Seguro de que deseas eliminar esta nave?')) {
           this.naveService.eliminarNave(id).subscribe({
             next: () => this.cargarNaves(),
             error: (err) => this.mostrarError('Error al eliminar la nave')
           });
         }
       }

       resetForm(): void {
         this.editMode.set(false);
         this.currentNaveId.set(null);
         this.naveForm.reset({ estado_operativo: 'activo' });
       }

       mostrarError(msg: string) {
         this.errorMsg.set(msg);
         setTimeout(() => this.errorMsg.set(null), 3000);
       }
     }

     ```
   * **`lista-naves.component.html`:**
     ```
     <div class="crud-container">
       <h2 class="crud-title">Gestión de Flota Imperial</h2>
       @if (errorMsg()) { <div class="msg error">{{ errorMsg() }}</div> }

       <form [formGroup]="naveForm" (ngSubmit)="onFormSubmit()" class="crud-form">
         <h3>{{ editMode() ? 'Actualizar Nave' : 'Registrar Nueva Nave' }}</h3>
         <div class="form-grid-3">
           <input formControlName="nombre" placeholder="Nombre (Ej: Devastator)">
           <input formControlName="clase" placeholder="Clase (Ej: Destructor Estelar)">
           <input formControlName="tripulacion" type="number" placeholder="Tripulación">
         </div>
         <select formControlName="estado_operativo">
           <option value="activo">Activo</option>
           <option value="en_reparacion">En Reparación</option>
           <option value="destruido">Destruido</option>
         </select>
         <div class="form-actions">
           <button type="submit" [disabled]="naveForm.invalid">{{ editMode() ? 'Actualizar' : 'Crear' }}</button>
           @if (editMode()) {
             <button type="button" (click)="resetForm()" class="btn-secondary">Cancelar</button>
           }
         </div>
       </form>

       <h3 class="crud-subtitle">Flota Registrada</h3>
       <div class="crud-list">
         @for (nave of naves(); track nave.id) {
           <div class="crud-card">
             <div class="card-info">
               <strong>{{ nave.nombre }}</strong> ({{nave.clase}})
               <small>Tripulación: {{ nave.tripulacion }} | Estado: {{nave.estado_operativo}}</small>
             </div>
             <div class="card-actions">
               <button (click)="onEdit(nave)" class="btn-edit">Editar</button>
               <button (click)="onDelete(nave.id!)" class="btn-delete">Eliminar</button>
             </div>
           </div>
         } @empty {
           <p>No hay naves en la flota.</p>
         }
       </div>
     </div>

     ```
   * **`lista-naves.component.css`:** (Copia los estilos de `lista-categories.component.css` si existen y pégalos aquí, o usa estos estilos base).
     ```
     :host { display: block; max-width: 900px; margin: 20px auto; }
     .crud-container { background: #2a2a2a; color: #eee; padding: 20px; border-radius: 8px; border: 1px solid #444; }
     .crud-title { color: #fff; border-bottom: 2px solid #e53935; padding-bottom: 10px; text-align: center; }
     .crud-subtitle { color: #ccc; border-bottom: 1px solid #555; padding-bottom: 5px; margin-top: 30px; }
     .crud-form { background: #333; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
     .form-grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 15px; }
     .crud-form input, .crud-form select { width: 100%; padding: 10px; background: #444; border: 1px solid #666; color: #fff; border-radius: 4px; box-sizing: border-box; }
     .form-actions { display: flex; gap: 10px; margin-top: 15px; }
     .crud-form button { background: #e53935; color: white; padding: 10px 15px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; }
     .crud-form button:disabled { background: #555; cursor: not-allowed; }
     .crud-form .btn-secondary { background: #777; }
     .crud-list { display: flex; flex-direction: column; gap: 10px; }
     .crud-card { display: flex; justify-content: space-between; align-items: center; background: #3a3a3a; padding: 15px; border-radius: 5px; }
     .card-info { display: flex; flex-direction: column; }
     .card-info strong { font-size: 1.1rem; }
     .card-info small { color: #bbb; }
     .card-actions { display: flex; gap: 10px; }
     .card-actions button { padding: 8px 12px; border: none; border-radius: 4px; cursor: pointer; }
     .btn-edit { background: #2196F3; color: white; }
     .btn-delete { background: #f44336; color: white; }
     .msg { padding: 15px; margin-bottom: 20px; border-radius: 5px; text-align: center; font-weight: bold; }
     .msg.error { background-color: #e53935; color: white; }

     ```

**Módulo 2: Emperadores (Crear)**

1. **Interface (`src/app/interfaces/emperador.interface.ts`):**
   * **Acción:** Crear archivo.
   * **Contenido:**
     ```
     export interface Emperador {
       id?: number;
       nombre: string;
       titulo: string;
       estado: 'vivo' | 'muerto' | 'clonado' | 'desconocido';
       createdAt?: string;
       updatedAt?: string;
     }

     ```
2. **Servicio (`src/app/services/emperador.service.ts`):**
   * **Acción:** Crear archivo.
   * **Contenido:**
     ```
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

     ```
3. **Componente (`src/app/components/lista-emperadores/`):**
   * **Acción:** Crear carpeta y 3 archivos (`.ts`, `.html`, `.css`).
   * **`lista-emperadores.component.ts`:**
     ```
     import { Component, OnInit, signal } from '@angular/core';
     import { CommonModule } from '@angular/common';
     import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
     import { EmperadorService } from '../../services/emperador.service';
     import { Emperador } from '../../interfaces/emperador.interface';

     @Component({
       selector: 'app-lista-emperadores',
       standalone: true,
       imports: [CommonModule, ReactiveFormsModule],
       templateUrl: './lista-emperadores.component.html',
       styleUrls: ['../lista-naves/lista-naves.component.css'] // Reutiliza los estilos
     })
     export class ListaEmperadoresComponent implements OnInit {
       items = signal<Emperador[]>([]);
       itemForm: FormGroup;
       editMode = signal(false);
       currentItemId = signal<number | null>(null);
       errorMsg = signal<string | null>(null);

       constructor(private service: EmperadorService, private fb: FormBuilder) {
         this.itemForm = this.fb.group({
           nombre: ['', Validators.required],
           titulo: ['Lord Sith', Validators.required],
           estado: ['vivo', Validators.required]
         });
       }

       ngOnInit(): void { this.cargarItems(); }

       cargarItems(): void {
         this.service.obtenerEmperadores().subscribe({
           next: (data) => this.items.set(data),
           error: (err) => this.mostrarError('Error al cargar emperadores')
         });
       }

       onFormSubmit(): void {
         if (this.itemForm.invalid) return;
         const data = this.itemForm.value;
         if (this.editMode() && this.currentItemId()) {
           this.service.actualizarEmperador(this.currentItemId()!, data).subscribe(() => this.reset());
         } else {
           this.service.crearEmperador(data).subscribe(() => this.reset());
         }
       }

       onEdit(item: Emperador): void {
         this.editMode.set(true);
         this.currentItemId.set(item.id!);
         this.itemForm.patchValue(item);
       }

       onDelete(id: number): void {
         if (confirm('¿Seguro?')) {
           this.service.eliminarEmperador(id).subscribe({
             next: () => this.cargarItems(),
             error: (err) => this.mostrarError('Error al eliminar')
           });
         }
       }

       reset(): void {
         this.editMode.set(false);
         this.currentItemId.set(null);
         this.itemForm.reset({ titulo: 'Lord Sith', estado: 'vivo' });
         this.cargarItems();
       }

       mostrarError(msg: string) {
         this.errorMsg.set(msg);
         setTimeout(() => this.errorMsg.set(null), 3000);
       }
     }

     ```
   * **`lista-emperadores.component.html`:**
     ```
     <div class="crud-container">
       <h2 class="crud-title">Gestión de Lores Sith</h2>
       @if (errorMsg()) { <div class="msg error">{{ errorMsg() }}</div> }

       <form [formGroup]="itemForm" (ngSubmit)="onFormSubmit()" class="crud-form">
         <h3>{{ editMode() ? 'Actualizar Lord Sith' : 'Registrar Lord Sith' }}</h3>
         <div class="form-grid-3">
           <input formControlName="nombre" placeholder="Nombre (Ej: Palpatine)">
           <input formControlName="titulo" placeholder="Título (Ej: Emperador)">
         </div>
         <select formControlName="estado">
           <option value="vivo">Vivo</option>
           <option value="muerto">Muerto</option>
           <option value="clonado">Clonado</option>
           <option value="desconocido">Desconocido</option>
         </select>
         <div class="form-actions">
           <button type="submit" [disabled]="itemForm.invalid">{{ editMode() ? 'Actualizar' : 'Crear' }}</button>
           @if (editMode()) {
             <button type="button" (click)="reset()" class="btn-secondary">Cancelar</button>
           }
         </div>
       </form>

       <h3 class="crud-subtitle">Lores Registrados</h3>
       <div class="crud-list">
         @for (item of items(); track item.id) {
           <div class="crud-card">
             <div class="card-info">
               <strong>{{ item.nombre }}</strong> ({{item.titulo}})
               <small>Estado: {{item.estado}}</small>
             </div>
             <div class="card-actions">
               <button (click)="onEdit(item)" class="btn-edit">Editar</button>
               <button (click)="onDelete(item.id!)" class="btn-delete">Eliminar</button>
             </div>
           </div>
         } @empty {
           <p>No hay Lores Sith registrados.</p>
         }
       </div>
     </div>

     ```
   * **`lista-emperadores.component.css`:** (Este archivo puede estar vacío, ya que el `.ts` apunta a los estilos de naves).

**Módulo 3: Misiones (Crear)**

1. **Interface (`src/app/interfaces/mision.interface.ts`):**
   * **Acción:** Crear archivo.
   * **Contenido:**
     ```
     export interface Mision {
       id?: number;
       nombre_clave: string;
       descripcion: string;
       planeta_objetivo: string;
       estado: 'planificada' | 'en_curso' | 'completada' | 'fallida';
       createdAt?: string;
       updatedAt?: string;
     }

     ```
2. **Servicio (`src/app/services/mision.service.ts`):**
   * **Acción:** Crear archivo.
   * **Contenido:**
     ```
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

     ```
3. **Componente (`src/app/components/lista-misiones/`):**
   * **Acción:** Crear carpeta y 3 archivos (`.ts`, `.html`, `.css`).
   * **`lista-misiones.component.ts`:**
     ```
     import { Component, OnInit, signal } from '@angular/core';
     import { CommonModule } from '@angular/common';
     import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
     import { MisionService } from '../../services/mision.service';
     import { Mision } from '../../interfaces/mision.interface';

     @Component({
       selector: 'app-lista-misiones',
       standalone: true,
       imports: [CommonModule, ReactiveFormsModule],
       templateUrl: './lista-misiones.component.html',
       styleUrls: ['../lista-naves/lista-naves.component.css'] // Reutiliza los estilos
     })
     export class ListaMisionesComponent implements OnInit {
       items = signal<Mision[]>([]);
       itemForm: FormGroup;
       editMode = signal(false);
       currentItemId = signal<number | null>(null);
       errorMsg = signal<string | null>(null);

       constructor(private service: MisionService, private fb: FormBuilder) {
         this.itemForm = this.fb.group({
           nombre_clave: ['', Validators.required],
           planeta_objetivo: ['', Validators.required],
           descripcion: [''],
           estado: ['planificada', Validators.required]
         });
       }

       ngOnInit(): void { this.cargarItems(); }

       cargarItems(): void {
         this.service.obtenerMisiones().subscribe({
           next: (data) => this.items.set(data),
           error: (err) => this.mostrarError('Error al cargar misiones')
         });
       }

       onFormSubmit(): void {
         if (this.itemForm.invalid) return;
         const data = this.itemForm.value;
         if (this.editMode() && this.currentItemId()) {
           this.service.actualizarMision(this.currentItemId()!, data).subscribe(() => this.reset());
         } else {
           this.service.crearMision(data).subscribe(() => this.reset());
         }
       }

       onEdit(item: Mision): void {
         this.editMode.set(true);
         this.currentItemId.set(item.id!);
         this.itemForm.patchValue(item);
       }

       onDelete(id: number): void {
         if (confirm('¿Seguro?')) {
           this.service.eliminarMision(id).subscribe({
             next: () => this.cargarItems(),
             error: (err) => this.mostrarError('Error al eliminar')
           });
         }
       }

       reset(): void {
         this.editMode.set(false);
         this.currentItemId.set(null);
         this.itemForm.reset({ estado: 'planificada' });
         this.cargarItems();
       }

       mostrarError(msg: string) {
         this.errorMsg.set(msg);
         setTimeout(() => this.errorMsg.set(null), 3000);
       }
     }

     ```
   * **`lista-misiones.component.html`:**
     ```
     <div class="crud-container">
       <h2 class="crud-title">Gestión de Misiones</h2>
       @if (errorMsg()) { <div class="msg error">{{ errorMsg() }}</div> }

       <form [formGroup]="itemForm" (ngSubmit)="onFormSubmit()" class="crud-form">
         <h3>{{ editMode() ? 'Actualizar Misión' : 'Nueva Misión' }}</h3>
         <div class="form-grid-3">
           <input formControlName="nombre_clave" placeholder="Nombre Clave (Ej: Operación Ceniza)">
           <input formControlName="planeta_objetivo" placeholder="Planeta (Ej: Vardos)">
           <input formControlName="descripcion" placeholder="Descripción breve">
         </div>
         <select formControlName="estado">
           <option value="planificada">Planificada</option>
           <option value="en_curso">En Curso</option>
           <option value="completada">Completada</option>
           <option value="fallida">Fallida</option>
         </select>
         <div class="form-actions">
           <button type="submit" [disabled]="itemForm.invalid">{{ editMode() ? 'Actualizar' : 'Crear' }}</button>
           @if (editMode()) {
             <button type="button" (click)="reset()" class="btn-secondary">Cancelar</button>
           }
         </div>
       </form>

       <h3 class="crud-subtitle">Misiones Activas</h3>
       <div class="crud-list">
         @for (item of items(); track item.id) {
           <div class="crud-card">
             <div class="card-info">
               <strong>{{ item.nombre_clave }}</strong> ({{item.planeta_objetivo}})
               <small>Estado: {{item.estado}}</small>
             </div>
             <div class="card-actions">
               <button (click)="onEdit(item)" class="btn-edit">Editar</button>
               <button (click)="onDelete(item.id!)" class="btn-delete">Eliminar</button>
             </div>
           </div>
         } @empty {
           <p>No hay misiones registradas.</p>
         }
       </div>
     </div>

     ```
   * **`lista-misiones.component.css`:** (Vacío, reutiliza estilos).

### 3. REPARAR ARCHIVOS CENTRALES (FRONTEND)

**3.1. Limpiar y Reconstruir `app.routes.ts`**

* **Acción:** Reemplaza el contenido completo.
* **Contenido:**
  ```
  import { Routes } from '@angular/router';
  // Importa TUS componentes de Login/Auth aquí
  // import { LoginComponent } from './components/login/login.component';

  // Importa los nuevos componentes
  import { ListaNavesComponent } from './components/lista-naves/lista-naves.component';
  import { ListaEmperadoresComponent } from './components/lista-emperadores/lista-emperadores.component';
  import { ListaMisionesComponent } from './components/lista-misiones/lista-misiones.component';

  export const routes: Routes = [
    // Asume que tienes un componente de login
    // { path: 'login', component: LoginComponent },
    { path: 'flota', component: ListaNavesComponent },
    { path: 'emperadores', component: ListaEmperadoresComponent },
    { path: 'misiones', component: ListaMisionesComponent },

    // Redirige a la flota por defecto
    { path: '', redirectTo: '/flota', pathMatch: 'full' },
    // { path: '**', redirectTo: '/login' } // O a login
  ];

  ```

**3.2. Limpiar `app.html` (o `app.component.html`)**

* **Acción:** Modifica tu HTML principal para reflejar las nuevas rutas.
* **Instrucción:**
  * **Elimina** los `routerLink` a `lista-categories`, `lista-estados`, `lista-news`.
  * **Añade** los nuevos `routerLink`:
    ```
    <nav>
      <!-- Asumo que tienes un link de Login/Logout -->
      <a routerLink="/flota" routerLinkActive="active">Flota</a>
      <a routerLink="/emperadores" routerLinkActive="active">Emperadores</a>
      <a routerLink="/misiones" routerLinkActive="active">Misiones</a>
    </nav>
    <router-outlet></router-outlet>

    ```

**3.3. Configurar Entorno de Producción**

* **Acción:** Modifica `src/environments/environment.prod.ts`.
* **Instrucción:**

  * Reemplaza el contenido con esto, **asegurándote de poner tu URL de Render** donde va el placeholder.

  ```
  export const environment = {
    production: true,
    // REEMPLAZA ESTO con tu URL pública de Render
    apiUrl: 'https://TU-API-EN-RENDER.onrender.com/api' 
  };

  ```
