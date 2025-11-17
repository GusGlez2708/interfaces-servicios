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