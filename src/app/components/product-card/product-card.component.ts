import { Component, ElementRef, Input, computed, inject, signal, viewChild } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { MessageService } from 'primeng/api';

import { Producto } from '../../core/class/models/producto';
import { CarritoService } from '../../core/services/carrito/carrito.service';
import { CompatibilidadCatalogoService } from '../../core/services/productos-compatibilidad/compatibilidad-catalogo.service';
import { MiAutoService } from '../../core/services/productos-compatibilidad/mi-auto.service';
import { AuthService } from '../../core/services/auth/auth.service';
import { avisarAgregado, precioFinal, unidadesDisponibles } from '../../shared/utils/pedido';
import { DatoFicha, FichaTecnica, leerFicha } from '../../shared/utils/ficha-tecnica';

/** Filas de la ficha que se ven sin desplegar "Ver ficha completa". */
const FILAS_VISIBLES = 5;

type Encaje = 'sirve' | 'no-figura' | 'sin-datos' | 'sin-auto';

/** Tarjeta de producto del tema cliente, con ficha de detalles (clases lp-pcard y lp-dialog). */
@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  host: { class: 'lp-pcard' },
  templateUrl: './product-card.component.html'
})
export class ProductCardComponent {
  @Input({ required: true }) set producto(valor: Producto) {
    this.productoSig.set(valor);
  }
  get producto(): Producto {
    return this.productoSig();
  }

  private readonly productoSig = signal<Producto>({ nombre: '' });
  private readonly carritoService = inject(CarritoService);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly compat = inject(CompatibilidadCatalogoService);
  private readonly miAuto = inject(MiAutoService);
  private readonly items = toSignal(this.carritoService.items$, { initialValue: this.carritoService.obtenerItems() });
  private readonly dialogo = viewChild<ElementRef<HTMLDialogElement>>('dialogoFicha');

  readonly ficha = computed<FichaTecnica>(() => leerFicha(this.productoSig()));
  /** Ficha completa: datos técnicos + equivalencias + forma de venta. */
  readonly filas = computed<DatoFicha[]>(() => {
    const f = this.ficha();
    return [
      ...f.ficha,
      ...(f.equivalencias ? [{ etiqueta: 'Equivale a (OE)', valor: f.equivalencias }] : []),
      ...(f.unidadVenta ? [{ etiqueta: 'Se vende', valor: f.unidadVenta }] : [])
    ];
  });
  readonly filasVisibles = computed(() => this.filas().slice(0, FILAS_VISIBLES));
  readonly filasExtra = computed(() => this.filas().slice(FILAS_VISIBLES));

  readonly vehiculos = computed(() => this.compat.vehiculosDe(this.productoSig().idProducto));
  readonly auto = this.miAuto.auto;
  readonly encaje = computed<Encaje>(() => {
    const auto = this.auto();
    if (!auto) return 'sin-auto';
    if (!this.vehiculos().length) return 'sin-datos';
    return this.vehiculos().some(v => v.idModelo === auto.idModelo) ? 'sirve' : 'no-figura';
  });

  readonly precio = computed(() => precioFinal(this.productoSig()));
  readonly disponibles = computed(() => unidadesDisponibles(this.productoSig()));
  readonly enPedido = computed(() => this.items().find(item => item.producto.idProducto === this.productoSig().idProducto)?.cantidad ?? 0);

  /** Visitantes sin sesión y clientes pueden pedir; el personal no. */
  puedePedir(): boolean {
    const rol = this.authService.obtenerRol();
    return rol === null || rol === 'CLIENTE';
  }

  agregar(): void {
    const agregado = this.carritoService.agregar(this.producto);
    avisarAgregado(this.messageService, this.producto, agregado, this.authService.estaAutenticado());
  }

  abrirFicha(): void {
    this.dialogo()?.nativeElement.showModal();
  }

  cerrarFicha(): void {
    this.dialogo()?.nativeElement.close();
  }

  /** Un clic en el fondo oscuro (fuera del contenido) cierra la ficha. */
  alPulsarFicha(evento: MouseEvent): void {
    if (evento.target === this.dialogo()?.nativeElement) this.cerrarFicha();
  }

  usarImagenAlternativa(evento: Event): void {
    const imagen = evento.currentTarget;
    if (imagen instanceof HTMLImageElement) imagen.src = '/images/logo.png';
  }
}
