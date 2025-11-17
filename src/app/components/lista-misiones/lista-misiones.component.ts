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
