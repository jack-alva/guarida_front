import { Proforma } from './proforma';
import { Empleado } from './empleado';
import { TipoComprobante } from './tipo-comprobante';
import { MetodoPago } from './metodo-pago';
export interface ComprobantePago {
  idComprobante?: number;
  proforma?: Proforma;
  empleadoCajero?: Empleado;
  tipoComprobante?: TipoComprobante;
  metodoPago?: MetodoPago;
  numeroComprobante: string;
  fechaPago?: string;
  montoTotalPagado?: number;
}
