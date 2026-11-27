import { DetalleProforma } from './detalle-proforma';
import { Usuario } from '../auth/usuario';
import { EstadoProforma } from './estado-proforma';
export interface Proforma {
  idProforma?: number;
  codigo: string;
  usuario?: Usuario;
  estadoProforma?: EstadoProforma;
  fechaEmision?: string;
  fechaVencimientoReserva?: string;
  subtotal?: number;
  detalles?: DetalleProforma[];
  igv?: number;
  total?: number;
  /** Datos opcionales que deja el cliente al reservar, para confirmar el montaje y avisarle. */
  vehiculoCliente?: string;
  whatsapp?: string;
}
