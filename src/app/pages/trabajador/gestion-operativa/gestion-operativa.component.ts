import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { CrudTableComponent } from '../../../shared/components/crud-table/crud-table.component';
import { EmpleadoService } from '../../../core/services/empleados/empleado.service';
import { MarcaRepuestoService } from '../../../core/services/marcas-repuesto/marca-repuesto.service';
import { MarcaVehiculoService } from '../../../core/services/marcas-vehiculo/marca-vehiculo.service';
import { ModeloVehiculoService } from '../../../core/services/modelos-vehiculo/modelo-vehiculo.service';
import { ProductoCompatibilidadService } from '../../../core/services/productos-compatibilidad/producto-compatibilidad.service';
import { EstadoOrdenCompraService } from '../../../core/services/estados-orden-compra/estado-orden-compra.service';
import { OrdenCompraService } from '../../../core/services/ordenes-compra/orden-compra.service';
import { DetalleOrdenCompraService } from '../../../core/services/detalles-orden-compra/detalle-orden-compra.service';
import { MetodoPagoService } from '../../../core/services/metodos-pago/metodo-pago.service';
import { TipoComprobanteService } from '../../../core/services/tipos-comprobante/tipo-comprobante.service';
import { ComprobantePagoService } from '../../../core/services/comprobantes-pago/comprobante-pago.service';
import { EstadoProformaService } from '../../../core/services/estados-proforma/estado-proforma.service';
import { AuthService } from '../../../core/services/auth/auth.service';
import { MetodoPago } from '../../../core/class/models/metodo-pago';
import { TipoComprobante } from '../../../core/class/models/tipo-comprobante';
import { EstadoOrdenCompraNombre, EstadoProformaNombre, METODOS_PAGO, MetodoPagoNombre, TIPOS_COMPROBANTE, TipoComprobanteNombre } from '../../../core/class/models/table-enums';

interface TablaOperativa { key: string; titulo: string; columnas: { label: string; field: string }[]; load: () => Observable<unknown[]>; }

@Component({
  selector: 'app-gestion-operativa', standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, CrudTableComponent],
  templateUrl: './gestion-operativa.component.html'
})
export class GestionOperativaComponent {
  tablas: TablaOperativa[];
  seleccionada: TablaOperativa;
  filas: Record<string, unknown>[] = [];
  error = '';
  readonly metodosPagoPermitidos: MetodoPagoNombre[] = [...METODOS_PAGO];
  readonly tiposComprobantePermitidos: TipoComprobanteNombre[] = [...TIPOS_COMPROBANTE];
  readonly estadosOrdenPermitidos: EstadoOrdenCompraNombre[] = ['SOLICITADA', 'RECIBIDA', 'CANCELADA'];
  readonly estadosProformaPermitidos: EstadoProformaNombre[] = ['PENDIENTE', 'PREPARANDO', 'LISTO_PARA_RECOGER', 'ENTREGADO', 'CANCELADO', 'VENCIDO'];
  metodosPago: MetodoPago[] = [];
  tiposComprobanteLista: TipoComprobante[] = [];
  nuevoMetodoPago: MetodoPagoNombre | '' = '';
  nuevoMetodoPagoId: number | null = null;
  nuevoTotalCompra = 0;
  guardandoMetodoPago = false;
  guardando = false;
  nuevoNombre = '';
  nuevoUsuarioId = 0;
  nuevoCodigoEmpleado = '';
  nuevaFechaIngreso = '';
  nuevoNombreModelo = '';
  nuevaMarcaVehiculoId = 0;
  nuevoProductoId = 0;
  nuevoModeloVehiculoId = 0;
  nuevoCodigoOrden = '';
  nuevoProveedorId = 0;
  nuevoEmpleadoId = 0;
  nuevoEstadoOrdenId = 0;
  nuevoOrdenCompraId = 0;
  nuevaCantidad = 1;
  nuevoCostoUnitario = 0;
  nuevaProformaId = 0;
  nuevoTipoComprobanteId = 0;
  nuevoNumeroComprobante = '';
  nuevoMontoPagado = 0;

  constructor(private empleados: EmpleadoService, private marcasRepuesto: MarcaRepuestoService, private marcasVehiculo: MarcaVehiculoService,
    private modelosVehiculo: ModeloVehiculoService, private compatibilidad: ProductoCompatibilidadService, private estadosOrden: EstadoOrdenCompraService,
    private ordenes: OrdenCompraService, private detallesOrden: DetalleOrdenCompraService, private metodosPagoService: MetodoPagoService,
    private tiposComprobante: TipoComprobanteService, private comprobantes: ComprobantePagoService,
    private estadosProforma: EstadoProformaService, authService: AuthService) {
    this.tablas = [
      { key: 'empleados', titulo: 'Empleados', columnas: [{ label: 'Código', field: 'codigoEmpleado' }, { label: 'ID de usuario', field: 'usuarioId' }, { label: 'Fecha de ingreso', field: 'fechaIngreso' }, { label: 'Activo', field: 'activo' }], load: () => empleados.getAll() },
      { key: 'marcas-repuesto', titulo: 'Marcas de repuesto', columnas: [{ label: 'Nombre', field: 'nombre' }], load: () => marcasRepuesto.getAll() },
      { key: 'marcas-vehiculo', titulo: 'Marcas de vehículo', columnas: [{ label: 'Nombre', field: 'nombre' }], load: () => marcasVehiculo.getAll() },
      { key: 'modelos-vehiculo', titulo: 'Modelos de vehículo', columnas: [{ label: 'Modelo', field: 'nombreModelo' }, { label: 'Marca', field: 'marcaVehiculo.nombre' }], load: () => modelosVehiculo.getAll() },
      { key: 'compatibilidades', titulo: 'Compatibilidad de productos', columnas: [{ label: 'Producto', field: 'producto.nombre' }, { label: 'Modelo', field: 'modeloVehiculo.nombreModelo' }], load: () => compatibilidad.getAll() },
      { key: 'estados-orden', titulo: 'Estados de orden de compra', columnas: [{ label: 'Estado', field: 'nombre' }], load: () => estadosOrden.getAll() },
      { key: 'estados-proforma', titulo: 'Estados de proforma', columnas: [{ label: 'Estado', field: 'nombre' }], load: () => estadosProforma.getAll() },
      { key: 'ordenes-compra', titulo: 'Órdenes de compra', columnas: [{ label: 'Código', field: 'codigoOrden' }, { label: 'Proveedor', field: 'proveedor.nombre' }, { label: 'Empleado', field: 'empleado.codigoEmpleado' }, { label: 'Estado', field: 'estadoOrdenCompra.nombre' }, { label: 'Emisión', field: 'fechaEmision' }, { label: 'Total', field: 'totalCompra' }], load: () => ordenes.getAll() },
      { key: 'detalles-orden', titulo: 'Detalles de orden de compra', columnas: [{ label: 'Orden', field: 'ordenCompra.codigoOrden' }, { label: 'Producto', field: 'producto.nombre' }, { label: 'Cantidad', field: 'cantidad' }, { label: 'Costo unitario', field: 'costoUnitario' }, { label: 'Subtotal', field: 'subtotal' }], load: () => detallesOrden.getAll() },
      { key: 'metodos-pago', titulo: 'Métodos de pago', columnas: [{ label: 'Método', field: 'nombre' }], load: () => this.metodosPagoService.getAll() },
      { key: 'tipos-comprobante', titulo: 'Tipos de comprobante', columnas: [{ label: 'Tipo', field: 'nombre' }], load: () => tiposComprobante.getAll() },
      { key: 'comprobantes-pago', titulo: 'Comprobantes de pago', columnas: [{ label: 'Número', field: 'numeroComprobante' }, { label: 'Proforma', field: 'proforma.codigo' }, { label: 'Cajero', field: 'empleadoCajero.codigoEmpleado' }, { label: 'Tipo', field: 'tipoComprobante.nombre' }, { label: 'Método', field: 'metodoPago.nombre' }, { label: 'Fecha de pago', field: 'fechaPago' }, { label: 'Monto', field: 'montoTotalPagado' }], load: () => comprobantes.getAll() }
    ];
    if (authService.obtenerRol() !== 'ADMINISTRADOR') {
      this.tablas = this.tablas.filter(tabla => tabla.key !== 'empleados');
    }
    this.seleccionada = this.tablas[0];
    this.cargar(this.seleccionada);
  }

  cargar(tabla: TablaOperativa): void {
    this.seleccionada = tabla; this.error = '';
    if (tabla.key === 'metodos-pago') this.metodosPagoService.getAll().subscribe({ next: items => this.metodosPago = items, error: () => this.metodosPago = [] });
    if (tabla.key === 'tipos-comprobante') this.tiposComprobante.getAll().subscribe({ next: items => this.tiposComprobanteLista = items, error: () => this.tiposComprobanteLista = [] });
    if (tabla.key === 'comprobantes-pago') {
      this.metodosPagoService.getAll().subscribe({ next: items => this.metodosPago = items, error: () => this.metodosPago = [] });
      this.tiposComprobante.getAll().subscribe({ next: items => this.tiposComprobanteLista = items, error: () => this.tiposComprobanteLista = [] });
    }
    tabla.load().subscribe({ next: rows => this.filas = rows as Record<string, unknown>[], error: () => { this.filas = []; this.error = 'No se pudo cargar la información. Verifica que el backend esté disponible.'; } });
  }

  valor(fila: Record<string, unknown>, path: string): string {
    const value = path.split('.').reduce<unknown>((current, part) => current && typeof current === 'object' ? (current as Record<string, unknown>)[part] : undefined, fila);
    if (typeof value === 'boolean') return value ? 'Sí' : 'No';
    return value == null ? '—' : String(value);
  }

  registrarMetodoPago(): void {
    if (!this.nuevoMetodoPago || this.guardandoMetodoPago) return;
    this.guardandoMetodoPago = true;
    this.metodosPagoService.create({ nombre: this.nuevoMetodoPago }).subscribe({
      next: created => { this.guardandoMetodoPago = false; this.nuevoMetodoPago = ''; this.metodosPago = [...this.metodosPago, created]; const table = this.tablas.find(item => item.key === 'metodos-pago'); if (table) this.cargar(table); },
      error: () => { this.guardandoMetodoPago = false; this.error = 'No se pudo registrar el método de pago.'; }
    });
  }

  registrarSeleccionada(): void {
    if (this.guardando) return;
    this.error = '';
    this.guardando = true;
    let solicitud: Observable<unknown> | null = null;
    switch (this.seleccionada.key) {
      case 'empleados':
        if (this.nuevoUsuarioId <= 0 || !this.nuevoCodigoEmpleado.trim()) break;
        solicitud = this.empleados.create({ usuarioId: this.nuevoUsuarioId, codigoEmpleado: this.nuevoCodigoEmpleado.trim(), fechaIngreso: this.nuevaFechaIngreso || undefined, activo: true });
        break;
      case 'marcas-repuesto':
        if (!this.nuevoNombre.trim()) break;
        solicitud = this.marcasRepuesto.create({ nombre: this.nuevoNombre.trim() });
        break;
      case 'marcas-vehiculo':
        if (!this.nuevoNombre.trim()) break;
        solicitud = this.marcasVehiculo.create({ nombre: this.nuevoNombre.trim() });
        break;
      case 'modelos-vehiculo':
        if (this.nuevaMarcaVehiculoId <= 0 || !this.nuevoNombreModelo.trim()) break;
        solicitud = this.modelosVehiculo.create({ marcaVehiculo: { idMarcaVehiculo: this.nuevaMarcaVehiculoId, nombre: '' }, nombreModelo: this.nuevoNombreModelo.trim() });
        break;
      case 'compatibilidades':
        if (this.nuevoProductoId <= 0 || this.nuevoModeloVehiculoId <= 0) break;
        solicitud = this.compatibilidad.create({ producto: { idProducto: this.nuevoProductoId, nombre: '' }, modeloVehiculo: { idModeloVehiculo: this.nuevoModeloVehiculoId, nombreModelo: '' } });
        break;
      case 'estados-orden':
        if (!this.nuevoNombre) break;
        solicitud = this.estadosOrden.create({ nombre: this.nuevoNombre as EstadoOrdenCompraNombre });
        break;
      case 'estados-proforma':
        if (!this.nuevoNombre) break;
        solicitud = this.estadosProforma.create({ nombre: this.nuevoNombre as EstadoProformaNombre });
        break;
      case 'ordenes-compra':
        if (!this.nuevoCodigoOrden.trim() || this.nuevoProveedorId <= 0 || this.nuevoEmpleadoId <= 0 || this.nuevoEstadoOrdenId <= 0) break;
        solicitud = this.ordenes.create({ codigoOrden: this.nuevoCodigoOrden.trim(), proveedor: { idProveedor: this.nuevoProveedorId, nombre: '', ruc: '' }, empleado: { idEmpleado: this.nuevoEmpleadoId, usuarioId: 0, codigoEmpleado: '', activo: true }, estadoOrdenCompra: { idEstadoOrden: this.nuevoEstadoOrdenId, nombre: 'SOLICITADA' }, totalCompra: this.nuevoTotalCompra });
        break;
      case 'detalles-orden':
        if (this.nuevoOrdenCompraId <= 0 || this.nuevoProductoId <= 0 || this.nuevaCantidad <= 0 || this.nuevoCostoUnitario <= 0) break;
        solicitud = this.detallesOrden.create({ ordenCompra: { idOrdenCompra: this.nuevoOrdenCompraId, codigoOrden: '' }, producto: { idProducto: this.nuevoProductoId, nombre: '' }, cantidad: this.nuevaCantidad, costoUnitario: this.nuevoCostoUnitario });
        break;
      case 'tipos-comprobante':
        if (!this.nuevoNombre) break;
        solicitud = this.tiposComprobante.create({ nombre: this.nuevoNombre as TipoComprobanteNombre });
        break;
      case 'comprobantes-pago':
        if (this.nuevaProformaId <= 0 || this.nuevoEmpleadoId <= 0 || this.nuevoTipoComprobanteId <= 0 || this.nuevoMetodoPagoId === null || this.nuevoMontoPagado <= 0) break;
        solicitud = this.comprobantes.create({ proforma: { idProforma: this.nuevaProformaId, codigo: '' }, empleadoCajero: { idEmpleado: this.nuevoEmpleadoId, usuarioId: 0, codigoEmpleado: '', activo: true }, tipoComprobante: { idTipoComprobante: this.nuevoTipoComprobanteId, nombre: 'BOLETA' }, metodoPago: { idMetodoPago: this.nuevoMetodoPagoId, nombre: 'EFECTIVO' }, numeroComprobante: this.nuevoNumeroComprobante.trim(), montoTotalPagado: this.nuevoMontoPagado });
        break;
    }
    if (!solicitud) {
      this.guardando = false;
      this.error = 'Completa los campos requeridos con valores válidos.';
      return;
    }
    solicitud.subscribe({
      next: () => { this.guardando = false; this.limpiarFormulario(); this.cargar(this.seleccionada); },
      error: () => { this.guardando = false; this.error = 'No se pudo guardar. Revisa que el endpoint y los datos relacionados estén disponibles.'; }
    });
  }

  eliminarFila(fila: Record<string, unknown>): void {
    const id = fila[this.claveTabla];
    if (typeof id !== 'number') {
      this.error = 'El registro no contiene el identificador de su tabla.';
      return;
    }
    const solicitudes: Record<string, (registroId: number) => Observable<void>> = {
      empleados: registroId => this.empleados.delete(registroId),
      'marcas-repuesto': registroId => this.marcasRepuesto.delete(registroId),
      'marcas-vehiculo': registroId => this.marcasVehiculo.delete(registroId),
      'modelos-vehiculo': registroId => this.modelosVehiculo.delete(registroId),
      compatibilidades: registroId => this.compatibilidad.delete(registroId),
      'estados-orden': registroId => this.estadosOrden.delete(registroId),
      'estados-proforma': registroId => this.estadosProforma.delete(registroId),
      'ordenes-compra': registroId => this.ordenes.delete(registroId),
      'detalles-orden': registroId => this.detallesOrden.delete(registroId),
      'metodos-pago': registroId => this.metodosPagoService.delete(registroId),
      'tipos-comprobante': registroId => this.tiposComprobante.delete(registroId),
      'comprobantes-pago': registroId => this.comprobantes.delete(registroId)
    };
    const solicitud = solicitudes[this.seleccionada.key]?.(id);
    if (!solicitud) return;
    this.error = '';
    solicitud.subscribe({
      next: () => this.cargar(this.seleccionada),
      error: () => this.error = 'No se pudo eliminar el registro. Puede estar asociado a otros datos.'
    });
  }

  private limpiarFormulario(): void {
    this.nuevoNombre = ''; this.nuevoUsuarioId = 0; this.nuevoCodigoEmpleado = ''; this.nuevaFechaIngreso = '';
    this.nuevoNombreModelo = ''; this.nuevaMarcaVehiculoId = 0; this.nuevoProductoId = 0; this.nuevoModeloVehiculoId = 0;
    this.nuevoCodigoOrden = ''; this.nuevoProveedorId = 0; this.nuevoEmpleadoId = 0; this.nuevoEstadoOrdenId = 0;
    this.nuevoOrdenCompraId = 0; this.nuevaCantidad = 1; this.nuevoCostoUnitario = 0; this.nuevaProformaId = 0;
    this.nuevoTipoComprobanteId = 0; this.nuevoNumeroComprobante = ''; this.nuevoMontoPagado = 0;
    this.nuevoMetodoPagoId = null; this.nuevoTotalCompra = 0;
  }

  get claveTabla(): string {
    const claves: Record<string, string> = {
      empleados: 'idEmpleado', 'marcas-repuesto': 'idMarcaRepuesto', 'marcas-vehiculo': 'idMarcaVehiculo',
      'modelos-vehiculo': 'idModeloVehiculo', compatibilidades: 'idCompatibilidad', 'estados-orden': 'idEstadoOrden',
      'estados-proforma': 'idEstadoProforma', 'ordenes-compra': 'idOrdenCompra', 'detalles-orden': 'idDetalleOrden',
      'metodos-pago': 'idMetodoPago', 'tipos-comprobante': 'idTipoComprobante', 'comprobantes-pago': 'idComprobante'
    };
    return claves[this.seleccionada.key] ?? 'id';
  }

  get opcionesNombre(): string[] {
    if (this.seleccionada.key === 'estados-orden') return this.estadosOrdenPermitidos;
    if (this.seleccionada.key === 'estados-proforma') return this.estadosProformaPermitidos;
    return this.tiposComprobantePermitidos;
  }
}
