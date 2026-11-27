import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { MessageService } from 'primeng/api';

import { CarritoItem } from '../../core/class/models/carrito-item';
import { Producto } from '../../core/class/models/producto';
import { CarritoService } from '../../core/services/carrito/carrito.service';
import { ProductoService } from '../../core/services/productos/producto.service';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { PasosPedidoComponent } from '../../shared/components/pasos-pedido/pasos-pedido.component';
import { HORAS_RESERVA, IGV, calcularTotales, conIgv, unidadesDisponibles } from '../../shared/utils/pedido';
import { AuthService } from '../../core/services/auth/auth.service';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [DecimalPipe, NgTemplateOutlet, RouterLink, ProductCardComponent, PasosPedidoComponent],
  templateUrl: './carrito.component.html'
})
export class CarritoComponent {
  private readonly carritoService = inject(CarritoService);
  private readonly messageService = inject(MessageService);

  readonly items = toSignal(this.carritoService.items$, { initialValue: this.carritoService.obtenerItems() });
  readonly unidades = computed(() => this.items().reduce((suma, item) => suma + item.cantidad, 0));
  readonly totales = computed(() => calcularTotales(this.items().reduce((suma, item) => suma + item.subtotal, 0)));

  readonly horasReserva = HORAS_RESERVA;
  readonly conIgv = conIgv;
  readonly conSesion = inject(AuthService).estaAutenticado();
  readonly igvPorcentaje = IGV * 100;

  /** Sugerencias para el carrito vacío: productos con stock. */
  private readonly productos = signal<Producto[]>([]);
  readonly sugeridos = computed(() => this.productos().filter(producto => unidadesDisponibles(producto) > 0).slice(0, 4));

  constructor() {
    inject(ProductoService).getAll().subscribe({ next: productos => this.productos.set(productos), error: () => this.productos.set([]) });
  }

  disponibles(item: CarritoItem): number {
    return unidadesDisponibles(item.producto);
  }

  aumentar(item: CarritoItem): void {
    if (!this.carritoService.agregar(item.producto)) {
      this.messageService.add({ severity: 'warn', summary: 'Sin más unidades', detail: `Solo hay ${this.disponibles(item)} disponibles de ${item.producto.nombre}.`, life: 4000 });
    }
  }

  disminuir(item: CarritoItem): void {
    if (item.producto.idProducto === undefined) return;
    if (item.cantidad === 1) { this.eliminar(item); return; }
    this.carritoService.disminuir(item.producto.idProducto);
  }

  eliminar(item: CarritoItem): void {
    if (item.producto.idProducto === undefined) return;
    this.carritoService.eliminar(item.producto.idProducto);
    this.messageService.add({ severity: 'info', summary: 'Quitado del pedido', detail: item.producto.nombre, life: 3000 });
  }

  usarImagenAlternativa(evento: Event): void {
    const imagen = evento.currentTarget;
    if (imagen instanceof HTMLImageElement) imagen.src = '/images/logo.png';
  }
}
