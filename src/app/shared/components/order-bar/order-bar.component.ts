import { Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

import { CarritoService } from '../../../core/services/carrito/carrito.service';
import { AuthService } from '../../../core/services/auth/auth.service';
import { conIgv } from '../../utils/pedido';

/**
 * Barra flotante "Tu pedido" (portada y catálogo). Deja un espacio al final de la
 * página para que la barra no tape el último contenido. Estilos: lp-orderbar.
 */
@Component({
  selector: 'app-order-bar',
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  template: `
    @if (visible()) {
      <div class="lp-orderbar__spacer" aria-hidden="true"></div>
      <aside class="lp-orderbar" aria-label="Tu pedido">
        <span class="lp-orderbar__icon" aria-hidden="true">
          <i class="pi pi-shopping-cart"></i>
          <span class="lp-orderbar__count">{{ cantidad() }}</span>
        </span>
        <span class="lp-orderbar__text">
          <strong>Tu pedido</strong>
          <span>S/ {{ total() | number: '1.2-2' }} con IGV, {{ cantidad() }} {{ cantidad() === 1 ? 'unidad' : 'unidades' }}</span>
        </span>
        <a routerLink="/carrito" class="lp-btn lp-btn--primary lp-btn--sm">Revisar pedido <i class="pi pi-arrow-right" aria-hidden="true"></i></a>
      </aside>
    }
  `
})
export class OrderBarComponent {
  private readonly carritoService = inject(CarritoService);
  private readonly authService = inject(AuthService);
  private readonly items = toSignal(this.carritoService.items$, { initialValue: this.carritoService.obtenerItems() });

  readonly cantidad = computed(() => this.items().reduce((suma, item) => suma + item.cantidad, 0));
  /** Con IGV, igual que el carrito: lo que se paga en tienda. */
  readonly total = computed(() => conIgv(this.items().reduce((suma, item) => suma + item.subtotal, 0)));

  visible(): boolean {
    const rol = this.authService.obtenerRol();
    return (rol === null || rol === 'CLIENTE') && this.cantidad() > 0;
  }
}
