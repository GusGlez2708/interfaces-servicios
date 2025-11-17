import { Routes } from '@angular/router';
import { ListaCategoriesComponent } from './components/lista-categories/lista-categories.component';
import { ListaNewsComponent } from './components/lista-news/lista-news.component';
import { ListaEstadosComponent } from './components/lista-estados/lista-estados.component';
import { ListaNavesComponent } from './components/lista-naves/lista-naves.component';

export const routes: Routes = [
  { path: 'categories', component: ListaCategoriesComponent },
  { path: 'news', component: ListaNewsComponent },
  { path: 'estados', component: ListaEstadosComponent },
  { path: 'flota-imperial', component: ListaNavesComponent },
  { path: '', redirectTo: '/categories', pathMatch: 'full' }
];