import { Rol } from '../models/rol';
export interface Usuario {
  idUsuario?: number;
  rol?: Rol;
  rolId?: number;
  rolNombre?: string;
  nombre: string;
  apellido: string;
  correo: string;
  dni?: string;
  telefono?: string;
  fechaRegistro?: string;
}
