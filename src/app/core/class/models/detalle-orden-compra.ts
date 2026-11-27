import { OrdenCompra } from './orden-compra';
import { Producto } from './producto';
export interface DetalleOrdenCompra {
  idDetalleOrden?: number;
  ordenCompra?: OrdenCompra;
  producto?: Producto;
  cantidad: number;
  costoUnitario: number;
  subtotal?: number;
}
