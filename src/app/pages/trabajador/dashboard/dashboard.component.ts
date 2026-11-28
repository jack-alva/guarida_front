import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { CrudTableComponent } from '../../../shared/components/crud-table/crud-table.component';
import { Producto } from '../../../core/class/models/producto';
import { Categoria } from '../../../core/class/models/categoria';
import { Proveedor } from '../../../core/class/models/proveedor';
import { ProductoService } from '../../../core/services/productos/producto.service';
import { CategoriaService } from '../../../core/services/categorias/categoria.service';
import { ProveedorService } from '../../../core/services/proveedores/proveedor.service';
import { ProformaService } from '../../../core/services/proformas/proforma.service';
import { Proforma } from '../../../core/class/models/proforma';
import { AuthService } from '../../../core/services/auth/auth.service';
import { Usuario } from '../../../core/class/auth/usuario';
import { UsuarioService } from '../../../core/services/usuarios/usuario.service';
import { MarcaRepuestoService } from '../../../core/services/marcas-repuesto/marca-repuesto.service';
import { RolNombre } from '../../../core/class/models/table-enums';
import { EstadoProformaNombre } from '../../../core/class/models/table-enums';
import { Rol } from '../../../core/class/models/rol';
import { RolService } from '../../../core/services/roles/rol.service';
import { UsuarioRequest } from '../../../core/class/dto/api-requests';
import { MarcaVehiculo } from '../../../core/class/models/marca-vehiculo';
import { ModeloVehiculo } from '../../../core/class/models/modelo-vehiculo';
import { ProductoCompatibilidad } from '../../../core/class/models/producto-compatibilidad';
import { OrdenCompra } from '../../../core/class/models/orden-compra';
import { DetalleOrdenCompra } from '../../../core/class/models/detalle-orden-compra';
import { EmpleadoService } from '../../../core/services/empleados/empleado.service';
import { EmpleadoResponse } from '../../../core/class/dto/api-responses';
import { MarcaVehiculoService } from '../../../core/services/marcas-vehiculo/marca-vehiculo.service';
import { ModeloVehiculoService } from '../../../core/services/modelos-vehiculo/modelo-vehiculo.service';
import { ProductoCompatibilidadService } from '../../../core/services/productos-compatibilidad/producto-compatibilidad.service';
import { OrdenCompraService } from '../../../core/services/ordenes-compra/orden-compra.service';
import { DetalleOrdenCompraService } from '../../../core/services/detalles-orden-compra/detalle-orden-compra.service';
import { EstadoOrdenCompraService } from '../../../core/services/estados-orden-compra/estado-orden-compra.service';
import { EstadoOrdenCompra } from '../../../core/class/models/estado-orden-compra';
import { ComprobantePagoService } from '../../../core/services/comprobantes-pago/comprobante-pago.service';
import { MetodoPagoService } from '../../../core/services/metodos-pago/metodo-pago.service';
import { TipoComprobanteService } from '../../../core/services/tipos-comprobante/tipo-comprobante.service';
import { MetodoPago } from '../../../core/class/models/metodo-pago';
import { TipoComprobante } from '../../../core/class/models/tipo-comprobante';
import { ComprobantePago } from '../../../core/class/models/comprobante-pago';
import { MarcaRepuesto } from '../../../core/class/models/marca-repuesto';
import { Empleado } from '../../../core/class/models/empleado';

type Seccion = 'proformas' | 'productos' | 'categorias' | 'proveedores' | 'usuarios' | 'ordenes-compra' | 'estadisticas';
type ProductoFormulario = Producto & Required<Pick<Producto, 'categoria' | 'marcaRepuesto' | 'proveedor' | 'precioVenta' | 'stockActual'>>;

@Component({ 
  selector: 'app-dashboard', 
  standalone: true, 
  imports: [
    CommonModule, 
    FormsModule,     
    ButtonModule, 
    DialogModule, 
    InputTextModule, 
    InputNumberModule, 
    SelectModule, 
    CrudTableComponent], 
  templateUrl: './dashboard.component.html', 
  styleUrl: './dashboard.component.css' })

export class DashboardComponent {
  seccion: Seccion = 'proformas'; 
  dialogo: 'producto' | 'categoria' | 'proveedor' | 'orden' | 'pago' | null = null;
  productos: Producto[] = []; 
  categorias: Categoria[] = []; 
  proveedores: Proveedor[] = []; 
  marcasRepuesto: { idMarcaRepuesto?: number; nombre: string }[] = [];
  marcaRepuestoNueva = '';
  fechaActual = new Date();
  proformas: Proforma[] = [];
  usuarios: Usuario[] = [];
  roles: Rol[] = [];
  mostrarFormularioUsuario = false;
  usuarioNuevo: UsuarioRequest = this.nuevoUsuarioVacio();
  errorUsuarios = '';
  empleados: EmpleadoResponse[] = [];
  marcasVehiculo: MarcaVehiculo[] = [];
  modelosVehiculo: ModeloVehiculo[] = [];
  compatibilidades: ProductoCompatibilidad[] = [];
  ordenes: OrdenCompra[] = [];
  detallesOrden: DetalleOrdenCompra[] = [];
  estadosOrden: EstadoOrdenCompra[] = [];
  metodosPago: MetodoPago[] = [];
  tiposComprobante: TipoComprobante[] = [];
  marcasVehiculoNueva: MarcaVehiculo = { nombre: '' };
  modeloNuevo: ModeloVehiculo = { nombreModelo: '' };
  compatibilidadNueva: ProductoCompatibilidad = {};
  marcaVehiculoId: number | null = null;
  compatibilidadProductoId: number | null = null;
  compatibilidadModeloId: number | null = null;
  mostrarFormularioOrden = false;
  mostrarFormularioPago = false;
  proveedorOrdenId: number | null = null;
  empleadoOrdenId: number | null = null;
  estadoOrdenId: number | null = null;
  lineasOrden: { productoId: number | null; cantidad: number; costoUnitario: number }[] = [];
  proformaPago: Proforma | null = null;
  metodoPagoId: number | null = null;
  tipoComprobanteId: number | null = null;
  error = '';
  categoriaSeleccionadaId: number | null = null;
  marcaSeleccionadaId: number | null = null;
  proveedorSeleccionadoId: number | null = null;
  producto: ProductoFormulario; 
  categoria: Categoria = { idCategoria: 0, nombre: '' }; 
  proveedor: Proveedor = { idProveedor: 0, nombre: '', ruc: '', telefono: '', correo: '', direccion: '' };
  readonly estados: EstadoProformaNombre[] = ['PENDIENTE', 'PREPARANDO', 'LISTO_PARA_RECOGER', 'ENTREGADO', 'CANCELADO', 'VENCIDO'];

  refrescar(): void { 
    this.error = '';
    this.productoService.getAll().subscribe({ next: items => this.productos = items, error: () => this.error = 'No se pudieron cargar los productos del backend.' });
    this.categoriaService.getAll().subscribe({ next: items => this.categorias = items, error: () => this.error = 'No se pudieron cargar las categorías del backend.' });
    this.proveedorService.getAll().subscribe({ next: items => this.proveedores = items, error: () => this.error = 'No se pudieron cargar los proveedores del backend.' });
    this.marcaRepuestoService.getAll().subscribe({ next: items => this.marcasRepuesto = items, error: () => this.error = 'No se pudieron cargar las marcas de repuesto.' });
    this.marcaVehiculoService.getAll().subscribe({ next: items => this.marcasVehiculo = items, error: () => undefined });
    this.modelosVehiculoService.getAll().subscribe({ next: items => this.modelosVehiculo = items, error: () => undefined });
    this.productoCompatibilidadService.getAll().subscribe({ next: items => this.compatibilidades = items, error: () => undefined });
    this.ordenCompraService.getAll().subscribe({ next: items => this.ordenes = items, error: () => undefined });
    this.detalleOrdenService.getAll().subscribe({ next: items => this.detallesOrden = items, error: () => undefined });
    this.estadoOrdenService.getAll().subscribe({ next: items => this.estadosOrden = items, error: () => undefined });
    this.empleadoService.getAll().subscribe({ next: items => this.empleados = items, error: () => undefined });
    this.metodoPagoService.getAll().subscribe({ next: items => this.metodosPago = items, error: () => undefined });
    this.tipoComprobanteService.getAll().subscribe({ next: items => this.tiposComprobante = items, error: () => undefined });
    this.proformaService.obtenerTodas().subscribe({
      next: items => this.proformas = items,
      error: () => this.error = 'No se pudieron cargar las proformas del backend.'
    });
    if (this.authService.obtenerRol() !== 'ADMINISTRADOR') return;
    this.rolService.getAll().subscribe({ next: roles => this.roles = roles, error: () => this.errorUsuarios = 'No se pudieron cargar los roles.' });
    this.usuarioService.getAll().subscribe({
      next: usuarios => {
        this.usuarios = usuarios.map(usuario => ({ ...usuario, rol: { idRol: usuario.rolId, nombre: usuario.rolNombre as RolNombre } }));
        this.errorUsuarios = '';
      },
      error: () => { this.usuarios = []; this.errorUsuarios = 'No se pudieron cargar los usuarios desde el backend.'; }
    });
  }

  abrirProducto(item?: Producto): void { 
    this.producto = item
      ? {
          ...item,
          categoria: item.categoria ?? { nombre: '' },
          marcaRepuesto: item.marcaRepuesto ?? { nombre: '' },
          proveedor: item.proveedor ?? { nombre: '', ruc: '' },
          precioVenta: item.precioVenta ?? 0,
          stockActual: item.stockActual ?? 0
        }
      : this.nuevoProducto(); 
    this.categoriaSeleccionadaId = this.producto.categoria.idCategoria ?? null;
    this.marcaSeleccionadaId = this.producto.marcaRepuesto.idMarcaRepuesto ?? null;
    this.proveedorSeleccionadoId = this.producto.proveedor.idProveedor ?? null;
    this.dialogo = 'producto'; 
  }

  guardarProducto(): void { 
    const categoria = this.categorias.find(item => item.idCategoria === this.categoriaSeleccionadaId);
    const marcaRepuesto = this.marcasRepuesto.find(item => item.idMarcaRepuesto === this.marcaSeleccionadaId);
    const proveedor = this.proveedores.find(item => item.idProveedor === this.proveedorSeleccionadoId);
    if (!this.producto.nombre.trim() || !categoria || !marcaRepuesto || (this.producto.precioVenta ?? 0) <= 0 || (this.producto.stockActual ?? -1) < 0) 
      return;
    const payload: Producto = { ...this.producto, categoria, marcaRepuesto, proveedor };
    const solicitud = this.producto.idProducto
      ? this.productoService.update(this.producto.idProducto, payload)
      : this.productoService.create((( { idProducto: _id, ...nuevo } ) => nuevo)(payload));
    solicitud.subscribe({ next: () => { this.dialogo = null; this.refrescar(); }, error: () => this.error = 'No se pudo guardar el producto. Comprueba que categoría y marca existan.' });
  }

  editarCategoria(item: Categoria): void { 
    this.categoria = { ...item }; 
    this.dialogo = 'categoria'; 
  }

  guardarCategoria(): void { 
    if (!this.categoria.nombre.trim()) 
      return; 
    const solicitud = this.categoria.idCategoria
      ? this.categoriaService.update(this.categoria.idCategoria, this.categoria)
      : this.categoriaService.create((( { idCategoria: _id, ...nueva } ) => nueva)(this.categoria));
    solicitud.subscribe({ next: () => { this.dialogo = null; this.categoria = { idCategoria: 0, nombre: '', descripcion: '' }; this.refrescar(); }, error: () => this.error = 'No se pudo guardar la categoría. Comprueba que el nombre no esté repetido.' });
  }

  editarProveedor(item: Proveedor): void { 
    this.proveedor = { ...item }; 
    this.dialogo = 'proveedor'; 
  }

  guardarProveedor(): void { 
    if (!this.proveedor.nombre.trim()) 
      return;
    const solicitud = this.proveedor.idProveedor
      ? this.proveedorService.update(this.proveedor.idProveedor, this.proveedor)
      : this.proveedorService.create((( { idProveedor: _id, ...nuevo } ) => nuevo)(this.proveedor));
    solicitud.subscribe({ next: () => { this.dialogo = null; this.proveedor = { idProveedor: 0, nombre: '', ruc: '', telefono: '', correo: '', direccion: '' }; this.refrescar(); }, error: () => this.error = 'No se pudo guardar el proveedor. Comprueba el RUC y el correo.' });
  }

  actualizarEstado(proforma: Proforma, estado: EstadoProformaNombre): void { 
    if (proforma.idProforma === undefined) return;
    this.proformaService.actualizarEstado(proforma.idProforma, estado).subscribe({
      next: () => this.refrescar(),
      error: () => this.error = 'No se pudo actualizar el estado de la proforma.'
    });
  }

  registrarPago(proforma: Proforma): void {
    if (proforma.idProforma === undefined) return;
    this.proformaPago = proforma;
    this.fechaActual = new Date();
    this.tipoComprobanteId = null;
    this.metodoPagoId = null;
    this.mostrarFormularioPago = true;
  }

  agregarLineaOrden(): void { this.lineasOrden.push({ productoId: null, cantidad: 1, costoUnitario: 0 }); }

  abrirOrden(): void {
    this.proveedorOrdenId = null;
    this.empleadoOrdenId = null;
    this.estadoOrdenId = this.estadosOrden[0]?.idEstadoOrden ?? null;
    this.lineasOrden = [];
    this.agregarLineaOrden();
    this.mostrarFormularioOrden = true;
  }

  guardarOrden(): void {
    const proveedor = this.proveedores.find(item => item.idProveedor === this.proveedorOrdenId);
    const empleado = this.empleados.find(item => item.idEmpleado === this.empleadoOrdenId);
    const estado = this.estadosOrden.find(item => item.idEstadoOrden === this.estadoOrdenId);
    if (!proveedor || !empleado || !estado || !this.lineasOrden.length || this.lineasOrden.some(linea => !linea.productoId || linea.cantidad < 1 || linea.costoUnitario <= 0)) return;
    const codigoOrden = `OC-${Date.now()}`;
    const orden: OrdenCompra = { codigoOrden, proveedor, empleado: { idEmpleado: empleado.idEmpleado } as Empleado, estadoOrdenCompra: estado,
      totalCompra: this.lineasOrden.reduce((total, linea) => total + linea.cantidad * linea.costoUnitario, 0) };
    this.ordenCompraService.create(orden).subscribe({
      next: creada => {
        const lineas = this.lineasOrden;
        let restantes = lineas.length;
        lineas.forEach(linea => {
          const producto = this.productos.find(item => item.idProducto === linea.productoId);
          if (!producto) return;
          this.detalleOrdenService.create({ ordenCompra: creada, producto, cantidad: linea.cantidad, costoUnitario: linea.costoUnitario }).subscribe({
            next: () => { restantes--; if (!restantes) { this.mostrarFormularioOrden = false; this.refrescar(); } },
            error: () => this.error = 'La orden se creó, pero no se pudieron guardar todos sus productos.'
          });
        });
      },
      error: () => this.error = 'No se pudo registrar la orden de compra.'
    });
  }

  guardarPago(): void {
    const proforma = this.proformaPago;
    const metodoPago = this.metodosPago.find(item => item.idMetodoPago === this.metodoPagoId);
    const tipoComprobante = this.tiposComprobante.find(item => item.idTipoComprobante === this.tipoComprobanteId);
    const empleado = this.empleados.find(item => item.usuarioId === this.authService.obtenerUsuario()?.idUsuario);
    if (!proforma || !metodoPago || !tipoComprobante || !empleado) {
      this.error = 'No se pudo identificar al trabajador que registra el pago.';
      return;
    }
    const comprobante: ComprobantePago = {
      proforma: { idProforma: proforma.idProforma } as Proforma, empleadoCajero: { idEmpleado: empleado.idEmpleado } as Empleado,
      metodoPago, tipoComprobante, numeroComprobante: `CP-${Date.now()}`, montoTotalPagado: proforma.total
    };
    this.comprobantePagoService.create(comprobante).subscribe({
      next: () => {
        if (proforma.idProforma === undefined) return;
        this.proformaService.registrarPago(proforma.idProforma).subscribe({
          next: () => { this.mostrarFormularioPago = false; this.refrescar(); },
          error: () => this.error = 'El comprobante se registró, pero no se pudo actualizar el estado de la proforma.'
        });
      },
      error: () => this.error = 'No se pudo registrar el comprobante de pago.'
    });
  }

  guardarMarcaVehiculo(): void {
    const nombre = this.marcasVehiculoNueva.nombre.trim();
    if (!nombre) return;
    this.marcaVehiculoService.create({ nombre }).subscribe({ next: () => { this.marcasVehiculoNueva = { nombre: '' }; this.refrescar(); }, error: () => this.error = 'No se pudo guardar la marca de vehículo.' });
  }

  guardarMarcaRepuesto(): void {
    const nombre = this.marcaRepuestoNueva.trim();
    if (!nombre) return;
    this.marcaRepuestoService.create({ nombre } as MarcaRepuesto).subscribe({ next: () => { this.marcaRepuestoNueva = ''; this.refrescar(); }, error: () => this.error = 'No se pudo guardar la marca de repuesto.' });
  }

  nombreEmpleado(empleado: EmpleadoResponse | null): string {
    if (!empleado) return '';
    const usuario = this.usuarios.find(item => item.idUsuario === empleado.usuarioId);
    return usuario ? `${usuario.nombre} ${usuario.apellido}` : 'Personal';
  }

  detallesDeOrden(idOrden?: number): DetalleOrdenCompra[] {
    return this.detallesOrden.filter(detalle => detalle.ordenCompra?.idOrdenCompra === idOrden);
  }

  nombreCompradorOrden(orden: OrdenCompra): string {
    const empleado = this.empleados.find(item => item.idEmpleado === orden.empleado?.idEmpleado) ?? null;
    return this.nombreEmpleado(empleado);
  }

  guardarModeloVehiculo(): void {
    const marcaVehiculo = this.marcasVehiculo.find(item => item.idMarcaVehiculo === this.marcaVehiculoId);
    if (!marcaVehiculo || !this.modeloNuevo.nombreModelo.trim()) return;
    this.modelosVehiculoService.create({ nombreModelo: this.modeloNuevo.nombreModelo.trim(), marcaVehiculo }).subscribe({ next: () => { this.modeloNuevo = { nombreModelo: '' }; this.refrescar(); }, error: () => this.error = 'No se pudo guardar el modelo.' });
  }

  guardarCompatibilidad(): void {
    const producto = this.productos.find(item => item.idProducto === this.compatibilidadProductoId);
    const modeloVehiculo = this.modelosVehiculo.find(item => item.idModeloVehiculo === this.compatibilidadModeloId);
    if (!producto || !modeloVehiculo) return;
    this.productoCompatibilidadService.create({ producto, modeloVehiculo }).subscribe({ next: () => { this.compatibilidadProductoId = null; this.compatibilidadModeloId = null; this.refrescar(); }, error: () => this.error = 'No se pudo guardar la compatibilidad.' });
  }

  constructor(private productoService: ProductoService, private categoriaService: CategoriaService,
    private proveedorService: ProveedorService, private proformaService: ProformaService,
    private authService: AuthService, private usuarioService: UsuarioService,
    private marcaRepuestoService: MarcaRepuestoService, private rolService: RolService,
    private marcaVehiculoService: MarcaVehiculoService, private modelosVehiculoService: ModeloVehiculoService,
    private productoCompatibilidadService: ProductoCompatibilidadService, private ordenCompraService: OrdenCompraService,
    private detalleOrdenService: DetalleOrdenCompraService, private empleadoService: EmpleadoService,
    private estadoOrdenService: EstadoOrdenCompraService, private metodoPagoService: MetodoPagoService,
    private tipoComprobanteService: TipoComprobanteService, private comprobantePagoService: ComprobantePagoService) {
      this.producto = this.nuevoProducto(); this.refrescar();
  }

  eliminarProducto(id: number): void { 
    this.productoService.delete(id).subscribe({ next: () => this.refrescar(), error: () => this.error = 'No se pudo eliminar el producto.' });
  }

  eliminarCategoria(id: number): void { 
    this.categoriaService.delete(id).subscribe({ next: () => this.refrescar(), error: () => this.error = 'No se pudo eliminar la categoría.' });
  }

  eliminarProveedor(id: number): void { 
    this.proveedorService.delete(id).subscribe({ next: () => this.refrescar(), error: () => this.error = 'No se pudo eliminar el proveedor.' });
  }

  guardarUsuario(): void {
    const solicitud = { ...this.usuarioNuevo, nombre: this.usuarioNuevo.nombre.trim(), apellido: this.usuarioNuevo.apellido.trim(), correo: this.usuarioNuevo.correo.trim() };
    if (!solicitud.nombre || !solicitud.apellido || !solicitud.correo || solicitud.password.length < 6 || solicitud.rolId <= 0) return;
    this.usuarioService.create(solicitud).subscribe({
      next: () => { this.mostrarFormularioUsuario = false; this.usuarioNuevo = this.nuevoUsuarioVacio(); this.refrescar(); },
      error: () => this.errorUsuarios = 'No se pudo crear la cuenta. Revisa el correo y el rol seleccionado.'
    });
  }

  get stockBajo(): number { 
    return this.productos.filter(item => (item.stockActual ?? 0) <= 10).length; 
  }

  private nuevoProducto(): ProductoFormulario { 
    return { 
      idProducto: 0, 
      codigo: this.productoService.siguienteCodigo(), 
      nombre: '', 
      descripcion: '', 
      categoria: { nombre: '' }, 
      marcaRepuesto: { nombre: '' },
       
      
      precioVenta: 0, 
      stockActual: 0, 
      imagenUrl: '', 
       
      proveedor: { nombre: '', ruc: '' }
    }; 
  }

  private nuevoUsuarioVacio(): UsuarioRequest {
    return { rolId: 0, nombre: '', apellido: '', correo: '', password: '', dni: '', telefono: '' };
  }
}

