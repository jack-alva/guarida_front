export const ROLES = ['CLIENTE', 'TRABAJADOR', 'ADMINISTRADOR'] as const;
export type RolNombre = typeof ROLES[number];

export const ESTADOS_ORDEN_COMPRA = ['SOLICITADA', 'RECIBIDA', 'CANCELADA'] as const;
export type EstadoOrdenCompraNombre = typeof ESTADOS_ORDEN_COMPRA[number];

export const ESTADOS_PROFORMA = ['PENDIENTE', 'PREPARANDO', 'LISTO_PARA_RECOGER', 'ENTREGADO', 'CANCELADO', 'VENCIDO'] as const;
export type EstadoProformaNombre = typeof ESTADOS_PROFORMA[number];

export const METODOS_PAGO = ['EFECTIVO', 'TARJETA_POS', 'YAPE', 'PLIN', 'TRANSFERENCIA'] as const;
export type MetodoPagoNombre = typeof METODOS_PAGO[number];

export const TIPOS_COMPROBANTE = ['BOLETA', 'FACTURA', 'TICKET'] as const;
export type TipoComprobanteNombre = typeof TIPOS_COMPROBANTE[number];
