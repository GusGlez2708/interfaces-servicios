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
