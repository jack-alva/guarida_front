import { Component, Input } from '@angular/core';
import { infoEstado } from '../../utils/estado-proforma';

/** Etiqueta de estado de una proforma, con el color de su significado. */
@Component({
  selector: 'app-estado-badge',
  standalone: true,
  template: `<span [class]="'lp-badge lp-badge--' + info.tono">{{ info.etiqueta }}</span>`
})
export class EstadoBadgeComponent {
  @Input() estado?: string;

  get info() {
    return infoEstado(this.estado);
  }
}
