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
