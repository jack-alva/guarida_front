import { Categoria } from './categoria';
import { MarcaRepuesto } from './marca-repuesto';
import { Proveedor } from './proveedor';
export interface Producto {
  idProducto?: number;
  codigo?: string;
  nombre: string;
  descripcion?: string;
  categoria?: Categoria;
  marcaRepuesto?: MarcaRepuesto;
  proveedor?: Proveedor;
  precioVenta?: number;
  stockActual?: number;
  stockReservado?: number;
  imagenUrl?: string;
  /** Ficha técnica en JSON (columna producto.especificaciones); se lee con leerFicha(). */
  especificaciones?: string;
}
