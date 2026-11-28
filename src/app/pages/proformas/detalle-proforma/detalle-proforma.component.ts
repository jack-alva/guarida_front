import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';

import { Proforma } from '../../../core/class/models/proforma';
import { ProformaService } from '../../../core/services/proformas/proforma.service';
import { EstadoBadgeComponent } from '../../../shared/components/estado-badge/estado-badge.component';
import { ProformaDocumentoComponent } from '../../../shared/components/proforma-documento/proforma-documento.component';
import { PasosPedidoComponent } from '../../../shared/components/pasos-pedido/pasos-pedido.component';
import { ESTADO_INFO, PASOS_PROFORMA, estaActiva, infoEstado } from '../../../shared/utils/estado-proforma';
import { horasRestantes } from '../../../shared/utils/pedido';
import { EstadoProformaNombre } from '../../../core/class/models/table-enums';

@Component({
  selector: 'app-detalle-proforma',
  standalone: true,
  imports: [DatePipe, RouterLink, EstadoBadgeComponent, ProformaDocumentoComponent, PasosPedidoComponent],
  templateUrl: './detalle-proforma.component.html'
})
export class DetalleProformaComponent {
  private readonly service = inject(ProformaService);
  private readonly messageService = inject(MessageService);

  readonly proforma = signal<Proforma | undefined>(undefined);
  /** true al llegar recién reservada (?nueva=1): se muestra la confirmación. */
  readonly recienCreada = signal(false);
  readonly confirmandoAnulacion = signal(false);

  readonly estado = computed(() => (this.proforma()?.estadoProforma?.nombre ?? 'PENDIENTE') as EstadoProformaNombre);
  readonly info = computed(() => infoEstado(this.estado()));
  readonly activa = computed(() => estaActiva(this.estado()));
  readonly terminada = computed(() => this.estado() === 'CANCELADO' || this.estado() === 'VENCIDO');
  readonly pasoActual = computed(() => PASOS_PROFORMA.indexOf(this.estado()));
  readonly horas = computed(() => horasRestantes(this.proforma()?.fechaVencimientoReserva));
  /** Solo se anula mientras la tienda aún no empezó a prepararla. */
  readonly anulable = computed(() => this.estado() === 'PENDIENTE');

  readonly pasos = PASOS_PROFORMA.map(estado => ({ estado, etiqueta: ESTADO_INFO[estado].etiqueta }));

  constructor() {
    const ruta = inject(ActivatedRoute);
    ruta.paramMap.subscribe(params => this.cargar(params.get('codigo') ?? ''));
    ruta.queryParamMap.subscribe(params => this.recienCreada.set(params.get('nueva') === '1'));
  }

  anular(): void {
    const actual = this.proforma();
    if (actual?.idProforma === undefined) return;
    this.service.actualizarEstado(actual.idProforma, 'CANCELADO').subscribe({
      next: actualizada => {
        this.proforma.set(actualizada);
        this.confirmandoAnulacion.set(false);
        this.recienCreada.set(false);
        this.messageService.add({ severity: 'info', summary: 'Reserva anulada', detail: `${actual.codigo}: las unidades volvieron al stock.`, life: 4000 });
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'No se pudo anular', detail: 'Vuelve a intentarlo en unos momentos.', life: 4000 })
    });
  }

  /** Comparte el código (WhatsApp, etc.) o lo copia si el navegador no permite compartir. */
  async compartir(): Promise<void> {
    const actual = this.proforma();
    if (!actual) return;
    const texto = `Mi reserva en La Guarida de los Repuestos: ${actual.codigo}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `Proforma ${actual.codigo}`, text: texto, url: location.href.split('?')[0] });
        return;
      }
      await navigator.clipboard.writeText(`${texto} ${location.href.split('?')[0]}`);
      this.messageService.add({ severity: 'success', summary: 'Código copiado', detail: 'Pégalo donde quieras compartirlo.', life: 3000 });
    } catch {
      // El cliente cerró el diálogo de compartir: no hace falta avisar nada.
    }
  }

  imprimir(): void {
    window.print();
  }

  private cargar(codigo: string): void {
    this.proforma.set(undefined);
    this.service.obtenerPorCodigo(codigo).subscribe({
      next: encontrada => this.proforma.set(encontrada),
      error: () => this.proforma.set(undefined)
    });
  }
}
