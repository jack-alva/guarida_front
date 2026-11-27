export interface LoginRequest {
  correo: string;
  password: string;
}

export interface RolRequest extends NombreRequest {}

export interface RegisterRequest extends LoginRequest {
  nombre: string;
  apellido: string;
  dni?: string;
  telefono?: string;
}

export interface UsuarioRequest extends Omit<RegisterRequest, 'dni' | 'telefono'> {
  rolId: number;
  dni?: string;
  telefono?: string;
}

export interface EmpleadoRequest {
  usuarioId: number;
  codigoEmpleado: string;
  fechaIngreso?: string;
  activo: boolean;
}

export interface ProductoRequest {
  nombre: string;
  descripcion?: string;
  precioVenta: number;
  stockActual: number;
  imagenUrl?: string;
  codigo?: string;
  marcaRepuestoId: number;
  categoriaId: number;
  proveedorId?: number;
}

export interface CategoriaRequest {
  nombre: string;
  descripcion?: string;
}

export interface ProveedorRequest {
  nombre: string;
  ruc?: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
}

export interface ModeloVehiculoRequest {
  marcaVehiculoId: number;
  nombreModelo: string;
}

export interface ProductoCompatibilidadRequest {
  productoId: number;
  modeloVehiculoId: number;
}

export interface OrdenCompraRequest {
  codigoOrden: string;
  proveedorId: number;
  empleadoId: number;
  estadoOrdenId: number;
  fechaRecepcion?: string;
  totalCompra?: number;
}

export interface DetalleOrdenCompraRequest {
  ordenCompraId: number;
  productoId: number;
  cantidad: number;
  costoUnitario: number;
}

export interface DetalleProformaRequest {
  productoId: number;
  cantidad: number;
}

export interface ProformaRequest {
  usuarioId: number;
  detalles: DetalleProformaRequest[];
  codigo?: string;
  estadoProformaId?: number;
}

export interface ComprobantePagoRequest {
  proformaId: number;
  empleadoCajeroId: number;
  tipoComprobanteId: number;
  metodoPagoId: number;
  numeroComprobante?: string;
  montoTotalPagado: number;
}

export interface NombreRequest {
  nombre: string;
}
