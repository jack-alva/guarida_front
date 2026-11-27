import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Proforma } from '../../../core/class/models/proforma';
import { ProformaService } from '../../../core/services/proformas/proforma.service';
import { ProformaCardComponent } from '../../../components/proforma-card/proforma-card.component';
import { estaActiva } from '../../../shared/utils/estado-proforma';

@Component({
  selector: 'app-mis-proformas',
  standalone: true,
  imports: [RouterLink, ProformaCardComponent],
  templateUrl: './mis-proformas.component.html'
})
export class MisProformasComponent {
  private readonly proformaService = inject(ProformaService);

  readonly proformas = signal<Proforma[]>([]);
  readonly pestana = signal<'activas' | 'historial'>('activas');

  readonly activas = computed(() => this.proformas().filter(proforma => estaActiva(proforma.estadoProforma?.nombre)));
  readonly historial = computed(() => this.proformas().filter(proforma => !estaActiva(proforma.estadoProforma?.nombre)));
  readonly lista = computed(() => this.pestana() === 'activas' ? this.activas() : this.historial());

  constructor() {
    this.proformaService.vencerReservasExpiradas();
    const propias = this.proformaService.obtenerProformasUsuario()
      .sort((a, b) => new Date(b.fechaEmision ?? 0).getTime() - new Date(a.fechaEmision ?? 0).getTime());
    this.proformas.set(propias);
    if (!this.activas().length && this.historial().length) this.pestana.set('historial');
  }
}
