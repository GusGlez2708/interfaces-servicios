import { Component, OnInit } from '@angular/core';
import { EstadoService } from '../../services/estado.service';
import { Estado } from '../../interfaces/estado.interface';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-lista-estados',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lista-estados.component.html',
  styleUrls: ['./lista-estados.component.css']
})
export class ListaEstadosComponent implements OnInit {

  estados: Estado[] = [];
  showForm = false;
  editingState: Estado | null = null;
  estadoData: Partial<Estado> = {
    nombre: '',
    abreviacion: ''
  };

  constructor(private estadoService: EstadoService) {
  }

  ngOnInit() {
    this.loadEstados();
  }

  loadEstados() {
    this.estadoService.obtenerEstados().subscribe((response: any) => {
      this.estados = response.data;
    });
  }

  showCreateForm() {
    this.editingState = null;
    this.estadoData = { nombre: '', abreviacion: '', activo: true, UserAlta: 'Admin', FechaAlta: '1990-01-01', UserMod: '', FechaMod: '1990-01-01', UserBaja: '', FechaBaja: '1990-01-01' };
    this.showForm = true;
  }

  showEditForm(estado: Estado) {
    this.editingState = estado;
    this.estadoData = { ...estado };
    this.showForm = true;
  }

  cancelEdit() {
    this.showForm = false;
    this.editingState = null;
  }

  saveState() {
    if (this.editingState) {
      this.estadoService.actualizarEstado(this.editingState.id!, this.estadoData).subscribe(() => {
        this.loadEstados();
        this.cancelEdit();
      });
    } else {
      this.estadoService.crearEstado(this.estadoData).subscribe(() => {
        this.loadEstados();
        this.cancelEdit();
      });
    }
  }

  deleteEstado(id: string) {
    if (confirm('¿Estás seguro de que quieres eliminar este estado?')) {
      this.estadoService.eliminarEstado(id).subscribe(() => {
        this.loadEstados();
      });
    }
  }
}
