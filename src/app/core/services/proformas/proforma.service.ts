import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Proforma } from '../../class/models/proforma';
import { CarritoService } from '../carrito/carrito.service';
import { AuthService } from '../auth/auth.service';
import { DetalleProforma } from '../../class/models/detalle-proforma';
import { ProductoService } from '../productos/producto.service';
import { EstadoProformaNombre } from '../../class/models/table-enums';
import { HORAS_RESERVA, calcularTotales } from '../../../shared/utils/pedido';
import { ESTADOS_ACTIVOS } from '../../../shared/utils/estado-proforma';

@Injectable({ providedIn: 'root' })
export class ProformaService {
  private readonly storageKey = 'proformas';
  private proformas: Proforma[] = [];
  constructor(private carritoService: CarritoService, private authService: AuthService,
    private productoService: ProductoService, @Inject(PLATFORM_ID) private platformId: object) {
    if (isPlatformBrowser(platformId)) {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) this.proformas = JSON.parse(stored) as Proforma[];
      this.vencerReservasExpiradas();
    }
  }

  /** Marca como VENCIDO (y libera el stock) toda reserva activa cuyo plazo de 48 h ya pasó. */
  vencerReservasExpiradas(): void {
    const ahora = Date.now();
    for (const proforma of this.proformas) {
      const activa = ESTADOS_ACTIVOS.includes((proforma.estadoProforma?.nombre ?? '') as EstadoProformaNombre);
      const vence = proforma.fechaVencimientoReserva ? new Date(proforma.fechaVencimientoReserva).getTime() : Infinity;
      if (activa && vence < ahora && proforma.idProforma !== undefined) this.actualizarEstado(proforma.idProforma, 'VENCIDO');
    }
  }
  private guardar(): void { if (isPlatformBrowser(this.platformId)) localStorage.setItem(this.storageKey, JSON.stringify(this.proformas)); }

  generarProforma(extra: { vehiculoCliente?: string; whatsapp?: string } = {}): Proforma | null {
    const usuario = this.authService.obtenerUsuario();
    const items = this.carritoService.obtenerItems();
    if (!usuario || items.length === 0 || items.some(item => item.cantidad > ((item.producto.stockActual ?? 0) - (item.producto.stockReservado ?? 0)))) return null;
    const detalles: DetalleProforma[] = items.map(item => ({
      producto: item.producto, cantidad: item.cantidad,
      precioUnitario: item.producto.precioVenta ?? 0, subtotal: item.subtotal
    }));
    const { subtotal, igv, total } = calcularTotales(this.carritoService.obtenerTotal());
    const proforma: Proforma = {
      idProforma: Math.max(0, ...this.proformas.map(p => p.idProforma ?? 0)) + 1,
      codigo: this.generarCodigo(), usuario,
      estadoProforma: { nombre: 'PENDIENTE' }, fechaEmision: new Date().toISOString(),
      fechaVencimientoReserva: new Date(Date.now() + HORAS_RESERVA * 60 * 60 * 1000).toISOString(),
      subtotal, igv, total, detalles,
      vehiculoCliente: extra.vehiculoCliente?.trim() || undefined,
      whatsapp: extra.whatsapp?.trim() || undefined
    };
    for (const detalle of detalles) {
      const producto = this.productoService.obtenerProductoPorId(detalle.producto?.idProducto ?? 0);
      if (producto) this.productoService.actualizarProducto({ ...producto, stockReservado: (producto.stockReservado ?? 0) + detalle.cantidad });
    }
    this.proformas = [...this.proformas, proforma]; this.guardar(); this.carritoService.limpiar(); return proforma;
  }
  obtenerProformasUsuario(): Proforma[] {
    const usuario = this.authService.obtenerUsuario();
    return usuario ? this.proformas.filter(p => p.usuario?.idUsuario === usuario.idUsuario) : [];
  }
  obtenerTodas(): Proforma[] { return [...this.proformas]; }
  obtenerPorCodigo(codigo: string): Proforma | undefined { return this.proformas.find(p => p.codigo === codigo); }
  actualizarEstado(idProforma: number, estado: EstadoProformaNombre): void {
    const actual = this.proformas.find(p => p.idProforma === idProforma);
    if (!actual || actual.estadoProforma?.nombre === estado) return;
    if (estado === 'CANCELADO' || estado === 'VENCIDO') this.liberarReserva(actual);
    this.proformas = this.proformas.map(p => p.idProforma === idProforma ? { ...p, estadoProforma: { ...p.estadoProforma, nombre: estado } } : p);
    this.guardar();
  }
  registrarPago(idProforma: number): void {
    this.proformas = this.proformas.map(p => p.idProforma === idProforma ? { ...p, estadoProforma: { ...p.estadoProforma, nombre: 'ENTREGADO' } } : p);
    this.guardar();
  }
  private liberarReserva(proforma: Proforma): void {
    for (const detalle of proforma.detalles ?? []) {
      const producto = this.productoService.obtenerProductoPorId(detalle.producto?.idProducto ?? 0);
      if (producto) this.productoService.actualizarProducto({ ...producto, stockReservado: Math.max(0, (producto.stockReservado ?? 0) - detalle.cantidad) });
    }
  }
  /** Código corto y fácil de dictar en el mostrador, p. ej. PRO-4K7Q2M. */
  private generarCodigo(): string {
    let codigo: string;
    do { codigo = `PRO-${Date.now().toString(36).toUpperCase().slice(-6)}`; } while (this.proformas.some(p => p.codigo === codigo));
    return codigo;
  }
}

