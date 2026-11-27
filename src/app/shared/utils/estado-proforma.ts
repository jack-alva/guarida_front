import { EstadoProformaNombre } from '../../core/class/models/table-enums';

export type TonoEstado = 'accent' | 'info' | 'ok' | 'muted' | 'danger';

interface InfoEstado {
  etiqueta: string;
  descripcion: string;
  tono: TonoEstado;
}

/** Textos para el cliente de cada estado de la tabla estado_proforma. */
export const ESTADO_INFO: Record<EstadoProformaNombre, InfoEstado> = {
  PENDIENTE: { etiqueta: 'Reservada', descripcion: 'Recibimos tu reserva. En breve empezamos a preparar tus repuestos.', tono: 'accent' },
  PREPARANDO: { etiqueta: 'En preparación', descripcion: 'Estamos reuniendo tus repuestos en el almacén.', tono: 'info' },
  LISTO_PARA_RECOGER: { etiqueta: 'Lista para recoger', descripcion: 'Tu pedido te espera en el mostrador. Lleva tu código.', tono: 'ok' },
  ENTREGADO: { etiqueta: 'Entregada', descripcion: 'Pagaste y retiraste tus repuestos. Gracias por tu compra.', tono: 'muted' },
  CANCELADO: { etiqueta: 'Cancelada', descripcion: 'La reserva se canceló y las unidades volvieron al stock.', tono: 'danger' },
  VENCIDO: { etiqueta: 'Vencida', descripcion: 'Pasaron las 48 horas sin recogerla y las unidades volvieron al stock.', tono: 'danger' }
};

/** Recorrido normal de una proforma, en orden. */
export const PASOS_PROFORMA: EstadoProformaNombre[] = ['PENDIENTE', 'PREPARANDO', 'LISTO_PARA_RECOGER', 'ENTREGADO'];

export const ESTADOS_ACTIVOS: EstadoProformaNombre[] = ['PENDIENTE', 'PREPARANDO', 'LISTO_PARA_RECOGER'];

export function infoEstado(nombre?: string): InfoEstado {
  return ESTADO_INFO[(nombre ?? 'PENDIENTE') as EstadoProformaNombre] ?? ESTADO_INFO.PENDIENTE;
}

export function estaActiva(nombre?: string): boolean {
  return ESTADOS_ACTIVOS.includes((nombre ?? '') as EstadoProformaNombre);
}
