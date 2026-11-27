import { Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

import { AuthService } from '../../../core/services/auth/auth.service';
import { CarritoService } from '../../../core/services/carrito/carrito.service';
import { ProformaService } from '../../../core/services/proformas/proforma.service';
import { ProformaCardComponent } from '../../../components/proforma-card/proforma-card.component';
import { estaActiva } from '../../../shared/utils/estado-proforma';
import { calcularTotales, horasRestantes } from '../../../shared/utils/pedido';

@Component({
  selector: 'app-dashboard-usuario',
  standalone: true,
  imports: [DecimalPipe, RouterLink, ProformaCardComponent],
  templateUrl: './dashboard-usuario.component.html'
})
export class DashboardUsuarioComponent {
  private readonly carritoService = inject(CarritoService);
  private readonly proformaService = inject(ProformaService);
  readonly usuario = inject(AuthService).obtenerUsuario();

  readonly items = toSignal(this.carritoService.items$, { initialValue: this.carritoService.obtenerItems() });
  readonly unidades = computed(() => this.items().reduce((suma, item) => suma + item.cantidad, 0));
  readonly totalPedido = computed(() => calcularTotales(this.items().reduce((suma, item) => suma + item.subtotal, 0)).total);

  readonly proformas = (() => {
    this.proformaService.vencerReservasExpiradas();
    return this.proformaService.obtenerProformasUsuario()
      .sort((a, b) => new Date(b.fechaEmision ?? 0).getTime() - new Date(a.fechaEmision ?? 0).getTime());
  })();
  readonly activas = this.proformas.filter(proforma => estaActiva(proforma.estadoProforma?.nombre));
  readonly recientes = this.proformas.slice(0, 3);
  /** Reserva activa que vence primero. */
  readonly proximaAVencer = [...this.activas].sort((a, b) =>
    new Date(a.fechaVencimientoReserva ?? 0).getTime() - new Date(b.fechaVencimientoReserva ?? 0).getTime())[0];

  horas(fecha?: string): number | null {
    return horasRestantes(fecha);
  }
}
