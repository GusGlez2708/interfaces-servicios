export interface Mision {
  id?: number;
  nombre_clave: string;
  descripcion: string;
  planeta_objetivo: string;
  estado: 'planificada' | 'en_curso' | 'completada' | 'fallida';
  createdAt?: string;
  updatedAt?: string;
}
