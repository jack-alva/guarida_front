import { Proforma } from './proforma';
import { Producto } from './producto';
export interface DetalleProforma {
  idDetalleProforma?: number;
  proforma?: Proforma;
  producto?: Producto;
  cantidad: number;
  precioUnitario: number;
  subtotal?: number;
}
