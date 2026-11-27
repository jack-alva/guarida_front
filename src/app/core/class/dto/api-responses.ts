export interface AuthResponse {
  token: string;
  tipo: string;
  idUsuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  roles: string[];
}

export interface UsuarioResponse {
  idUsuario: number;
  rolId: number;
  rolNombre: string;
  nombre: string;
  apellido: string;
  correo: string;
  dni?: string;
  telefono?: string;
  fechaRegistro?: string;
}

export interface RolResponse {
  idRol: number;
  nombre: string;
}

export interface EmpleadoResponse {
  idEmpleado: number;
  usuarioId: number;
  codigoEmpleado: string;
  fechaIngreso?: string;
  activo: boolean;
}

export interface CategoriaResponse {
  idCategoria: number;
  nombre: string;
  descripcion?: string;
}

export interface ProveedorResponse {
  idProveedor: number;
  nombre: string;
  ruc?: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
}

export interface MarcaRepuestoResponse {
  idMarcaRepuesto: number;
  nombre: string;
}

export interface MarcaVehiculoResponse {
  idMarcaVehiculo: number;
  nombre: string;
}

export interface EstadoOrdenCompraResponse {
  idEstadoOrden: number;
  nombre: string;
}

export interface EstadoProformaResponse {
  idEstadoProforma: number;
  nombre: string;
}

export interface MetodoPagoResponse {
  idMetodoPago: number;
  nombre: string;
}

export interface TipoComprobanteResponse {
  idTipoComprobante: number;
  nombre: string;
}

export interface ProductoResponse {
  idProducto: number;
  nombre: string;
  descripcion?: string;
  precioVenta: number;
  stockActual: number;
  stockReservado: number;
  imagenUrl?: string;
  marcaRepuestoId: number;
  marcaRepuestoNombre: string;
  codigo?: string;
  categoriaNombre: string;
  categoriaId: number;
  proveedorNombre?: string;
  proveedorId?: number;
}

export interface ModeloVehiculoResponse {
  idModeloVehiculo: number;
  marcaVehiculoId: number;
  marcaVehiculoNombre: string;
  nombreModelo: string;
}

export interface ProductoCompatibilidadResponse {
  idCompatibilidad: number;
  productoId: number;
  productoNombre: string;
  modeloVehiculoId: number;
  modeloVehiculoNombre: string;
  marcaVehiculoNombre: string;
}

export interface OrdenCompraResponse {
  idOrdenCompra: number;
  codigoOrden: string;
  proveedorId: number;
  proveedorNombre: string;
  empleadoId: number;
  codigoEmpleado: string;
  estadoOrdenId: number;
  estadoOrdenNombre: string;
  fechaEmision?: string;
  fechaRecepcion?: string;
  totalCompra?: number;
}

export interface DetalleOrdenCompraResponse {
  idDetalleOrden: number;
  ordenCompraId: number;
  codigoOrden: string;
  productoId: number;
  productoNombre: string;
  cantidad: number;
  costoUnitario: number;
  subtotal: number;
}

export interface DetalleProformaResponse {
  idDetalleProforma: number;
  proformaId: number;
  productoId: number;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface ProformaResponse {
  idProforma: number;
  codigo: string;
  usuarioId: number;
  usuarioNombre: string;
  estadoProformaId: number;
  estadoProformaNombre: string;
  fechaEmision?: string;
  fechaVencimientoReserva?: string;
  subtotal: number;
  igv: number;
  total: number;
  detalles: DetalleProformaResponse[];
}

export interface ComprobantePagoResponse {
  idComprobante: number;
  proformaId: number;
  proformaCodigo: string;
  empleadoCajeroId: number;
  codigoEmpleadoCajero: string;
  tipoComprobanteId: number;
  tipoComprobanteNombre: string;
  metodoPagoId: number;
  metodoPagoNombre: string;
  numeroComprobante?: string;
  fechaPago?: string;
  montoTotalPagado: number;
}
