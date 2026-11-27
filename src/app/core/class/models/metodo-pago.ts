import { MetodoPagoNombre } from './table-enums';
export interface MetodoPago {
  idMetodoPago?: number;
  nombre: MetodoPagoNombre;
}
