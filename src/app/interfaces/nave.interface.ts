export interface NaveImperial {
  id?: number;
  nombre: string;
  clase: string;
  tripulacion: number;
  estado_operativo: 'activo' | 'en_reparacion' | 'destruido';
  createdAt?: string;
  updatedAt?: string;
}
