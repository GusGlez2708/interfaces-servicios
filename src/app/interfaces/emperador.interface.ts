export interface Emperador {
  id?: number;
  nombre: string;
  titulo: string;
  estado: 'vivo' | 'muerto' | 'clonado' | 'desconocido';
  createdAt?: string;
  updatedAt?: string;
}
