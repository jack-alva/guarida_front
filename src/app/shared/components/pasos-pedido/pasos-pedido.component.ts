import { Component, Input } from '@angular/core';

/** Indicador de avance del pedido: Tu pedido, Confirmación, Recojo en tienda. */
@Component({
  selector: 'app-pasos-pedido',
  standalone: true,
  template: `
    <ol class="lp-stepper" aria-label="Avance del pedido">
      @for (paso of pasos; track paso; let i = $index) {
        <li class="lp-stepper__item" [class.is-done]="i + 1 < actual" [class.is-current]="i + 1 === actual"
          [attr.aria-current]="i + 1 === actual ? 'step' : null">
          <span class="lp-stepper__dot">
            @if (i + 1 < actual) { <i class="pi pi-check" aria-hidden="true"></i> } @else { {{ i + 1 }} }
          </span>
          <span class="lp-stepper__label">{{ paso }}</span>
        </li>
      }
    </ol>
  `
})
export class PasosPedidoComponent {
  @Input({ required: true }) actual!: 1 | 2 | 3;
  readonly pasos = ['Tu pedido', 'Confirmación', 'Recojo en tienda'];
}
