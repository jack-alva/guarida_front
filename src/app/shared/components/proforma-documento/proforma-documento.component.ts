import { Component, Input } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';

import { Proforma } from '../../../core/class/models/proforma';
import { EstadoBadgeComponent } from '../estado-badge/estado-badge.component';
import { IGV, METODOS_PAGO_TIENDA, calcularTotales } from '../../utils/pedido';
import { leerFicha } from '../../utils/ficha-tecnica';
import { Producto } from '../../../core/class/models/producto';

/** Documento de la proforma, listo para pantalla e impresión (clases lp-doc). */
@Component({
  selector: 'app-proforma-documento',
  standalone: true,
  imports: [DatePipe, DecimalPipe, EstadoBadgeComponent],
  templateUrl: './proforma-documento.component.html'
})
export class ProformaDocumentoComponent {
  @Input({ required: true }) proforma!: Proforma;

  readonly igvPorcentaje = IGV * 100;
  readonly metodosPago = METODOS_PAGO_TIENDA.join(', ');

  /** Totales recalculados y redondeados (las proformas antiguas guardaban decimales sueltos). */
  get totales() {
    const subtotal = this.proforma.subtotal ?? (this.proforma.detalles ?? []).reduce((suma, d) => suma + (d.subtotal ?? 0), 0);
    return calcularTotales(subtotal);
  }

  numeroParte(producto?: Producto): string | undefined {
    return leerFicha(producto).numeroParte;
  }

  get unidades(): number {
    return (this.proforma.detalles ?? []).reduce((suma, detalle) => suma + detalle.cantidad, 0);
  }
}
