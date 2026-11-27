import { MessageService } from 'primeng/api';
import { Producto } from '../../core/class/models/producto';

/** IGV que la proforma suma al subtotal (los precios del catálogo no lo incluyen). */
export const IGV = 0.18;

/** Horas que una proforma mantiene las unidades apartadas. */
export const HORAS_RESERVA = 48;

/** Medios de pago en tienda (tabla metodo_pago). */
export const METODOS_PAGO_TIENDA = ['Efectivo', 'Tarjeta', 'Yape', 'Plin', 'Transferencia'];

export function redondear(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

export function calcularTotales(subtotal: number): { subtotal: number; igv: number; total: number } {
  const base = redondear(subtotal);
  const igv = redondear(base * IGV);
  return { subtotal: base, igv, total: redondear(base + igv) };
}

/** Monto con IGV incluido (lo que el cliente paga en tienda). */
export function conIgv(monto: number): number {
  return redondear(monto * (1 + IGV));
}

/** Precio final de un producto, IGV incluido. */
export function precioFinal(producto: Producto): number {
  return conIgv(producto.precioVenta ?? 0);
}

export function unidadesDisponibles(producto: Producto): number {
  return Math.max(0, (producto.stockActual ?? 0) - (producto.stockReservado ?? 0));
}

/** Horas que faltan hasta la fecha indicada (0 si ya pasó, null si no hay fecha). */
export function horasRestantes(fechaIso?: string): number | null {
  if (!fechaIso) return null;
  return Math.max(0, Math.ceil((new Date(fechaIso).getTime() - Date.now()) / 3_600_000));
}

/** Aviso estándar al intentar añadir un producto al pedido. */
export function avisarAgregado(mensajes: MessageService, producto: Producto, agregado: boolean, conSesion: boolean): void {
  if (!agregado) {
    mensajes.add({ severity: 'warn', summary: 'Sin más unidades', detail: `Solo hay ${unidadesDisponibles(producto)} disponibles de ${producto.nombre}.`, life: 4000 });
    return;
  }
  const detalle = conSesion
    ? `${producto.nombre} está en tu pedido.`
    : `${producto.nombre} está en tu pedido. Te pediremos iniciar sesión solo al reservar.`;
  mensajes.add({ severity: 'success', summary: 'Agregado al pedido', detail: detalle, life: 3500 });
}
