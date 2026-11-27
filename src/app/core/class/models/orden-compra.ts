import { Proveedor } from './proveedor';
import { Empleado } from './empleado';
import { EstadoOrdenCompra } from './estado-orden-compra';
export interface OrdenCompra {
  idOrdenCompra?: number;
  codigoOrden: string;
  proveedor?: Proveedor;
  empleado?: Empleado;
  estadoOrdenCompra?: EstadoOrdenCompra;
  fechaEmision?: string;
  fechaRecepcion?: string;
  totalCompra?: number;
}
