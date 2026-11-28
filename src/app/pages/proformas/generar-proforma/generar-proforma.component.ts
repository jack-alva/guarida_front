import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

import { ProformaService } from '../../../core/services/proformas/proforma.service';
import { CarritoService } from '../../../core/services/carrito/carrito.service';
import { AuthService } from '../../../core/services/auth/auth.service';
import { MiAutoService } from '../../../core/services/productos-compatibilidad/mi-auto.service';
import { PasosPedidoComponent } from '../../../shared/components/pasos-pedido/pasos-pedido.component';
import { HORAS_RESERVA, IGV, METODOS_PAGO_TIENDA, calcularTotales, conIgv, unidadesDisponibles } from '../../../shared/utils/pedido';

@Component({
  selector: 'app-generar-proforma',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, PasosPedidoComponent],
  templateUrl: './generar-proforma.component.html'
})
export class GenerarProformaComponent {
  private readonly proformaService = inject(ProformaService);
  private readonly carritoService = inject(CarritoService);
  private readonly router = inject(Router);
  readonly usuario = inject(AuthService).obtenerUsuario();

  readonly items = toSignal(this.carritoService.items$, { initialValue: this.carritoService.obtenerItems() });
  readonly unidades = computed(() => this.items().reduce((suma, item) => suma + item.cantidad, 0));
  readonly totales = computed(() => calcularTotales(this.items().reduce((suma, item) => suma + item.subtotal, 0)));

  /** Opcionales: el auto (para confirmar el montaje) y un WhatsApp para avisar cuando esté listo. */
  readonly vehiculo = signal(inject(MiAutoService).auto()?.nombre ?? '');
  readonly whatsapp = signal('');
  readonly whatsappInvalido = computed(() => {
    const numero = this.whatsapp().replace(/[\s-]/g, '');
    return numero !== '' && !/^(\+?51)?9\d{8}$/.test(numero);
  });

  readonly error = signal('');
  readonly confirmando = signal(false);

  readonly horasReserva = HORAS_RESERVA;
  readonly igvPorcentaje = IGV * 100;
  readonly metodosPago = METODOS_PAGO_TIENDA;
  readonly conIgv = conIgv;
  /** Fecha límite si confirma ahora (se fija de verdad al confirmar). */
  limiteEstimado(): Date {
    return new Date(Date.now() + HORAS_RESERVA * 3_600_000);
  }

  confirmar(): void {
    this.error.set('');
    // En móvil el aviso puede quedar fuera de pantalla: se lleva a la vista cuando aparece.
    setTimeout(() => this.error() && document.querySelector('.lp-summary .lp-alert')?.scrollIntoView({ block: 'center' }));
    if (this.whatsappInvalido()) {
      this.error.set('Revisa el WhatsApp: debe ser un celular peruano de 9 dígitos que empiece con 9.');
      return;
    }
    // Se nombra el producto sin stock suficiente para que el cliente sepa qué ajustar.
    const sinStock = this.items().find(item => item.cantidad > unidadesDisponibles(item.producto));
    if (sinStock) {
      this.error.set(`Ya no hay ${sinStock.cantidad} unidades de ${sinStock.producto.nombre}. Ajusta la cantidad en tu pedido.`);
      return;
    }
    this.confirmando.set(true);
    this.proformaService.generarProforma({ vehiculoCliente: this.vehiculo(), whatsapp: this.whatsapp() }).subscribe({
      next: resultado => {
        this.confirmando.set(false);
        // La confirmación vive en la URL de la proforma: recargar o volver no la pierde.
        this.router.navigate(['/proformas', resultado.codigo], { queryParams: { nueva: 1 }, replaceUrl: true });
      },
      error: error => {
        this.confirmando.set(false);
        this.error.set(error?.error?.mensaje ?? 'No pudimos guardar la reserva. Revisa tu sesión y el stock disponible e inténtalo de nuevo.');
      }
    });
  }
}
