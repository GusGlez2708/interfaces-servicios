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
