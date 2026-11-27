import { Component, Input } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Proforma } from '../../core/class/models/proforma';
import { EstadoBadgeComponent } from '../../shared/components/estado-badge/estado-badge.component';
import { estaActiva, infoEstado } from '../../shared/utils/estado-proforma';
import { calcularTotales, horasRestantes } from '../../shared/utils/pedido';

/** Resumen de una proforma en listas (Mis proformas, Mi cuenta). Estilos: lp-pf. */
@Component({
  selector: 'app-proforma-card',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, EstadoBadgeComponent],
  template: `
    <a class="lp-pf" [routerLink]="['/proformas', proforma.codigo]" [attr.aria-label]="'Ver proforma ' + proforma.codigo">
      <div class="lp-pf__top">
        <span class="lp-pf__code">{{ proforma.codigo }}</span>
        <app-estado-badge [estado]="proforma.estadoProforma?.nombre" />
      </div>
      <p class="lp-pf__items">{{ resumenProductos }}</p>
      <div class="lp-pf__bottom">
        <span>{{ proforma.fechaEmision | date: "d MMM yyyy, HH:mm" }}</span>
        @if (activa && horas !== null) {
          <span class="lp-pf__expiry">
            <i class="pi pi-clock" aria-hidden="true"></i> {{ horas > 0 ? 'Vence en ' + horas + ' h' : 'Vence hoy' }}
          </span>
        } @else {
          <span>{{ descripcionCorta }}</span>
        }
        <strong class="lp-pf__total">S/ {{ total | number: '1.2-2' }}</strong>
      </div>
    </a>
  `
})
export class ProformaCardComponent {
  @Input({ required: true }) proforma!: Proforma;

  get activa(): boolean {
    return estaActiva(this.proforma.estadoProforma?.nombre);
  }

  get horas(): number | null {
    return horasRestantes(this.proforma.fechaVencimientoReserva);
  }

  get total(): number {
    return calcularTotales(this.proforma.subtotal ?? 0).total;
  }

  get descripcionCorta(): string {
    return infoEstado(this.proforma.estadoProforma?.nombre).etiqueta;
  }

  get resumenProductos(): string {
    const nombres = (this.proforma.detalles ?? []).map(detalle => `${detalle.cantidad} × ${detalle.producto?.nombre ?? 'Repuesto'}`);
    if (nombres.length <= 2) return nombres.join(', ');
    return `${nombres.slice(0, 2).join(', ')} y ${nombres.length - 2} más`;
  }
}
