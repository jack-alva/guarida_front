import { Component, Input } from '@angular/core';

/**
 * Espacio reservado para una foto. Mientras no tenga `src` muestra un marcador con
 * la descripción y el tamaño recomendado; al asignar `src` muestra la imagen real.
 * Estilos en landing.css (clases lp-slot).
 */
@Component({
  selector: 'app-image-slot',
  standalone: true,
  host: { class: 'lp-slot' },
  template: `
    @if (src) {
      <img class="lp-slot__img" [src]="src" [alt]="alt || label" [attr.loading]="prioritaria ? 'eager' : 'lazy'" />
    } @else {
      <div class="lp-slot__ph" role="img" [attr.aria-label]="'Espacio reservado para imagen: ' + label">
        <i class="pi pi-image lp-slot__icon" aria-hidden="true"></i>
        <span class="lp-slot__label">{{ label }}</span>
        @if (medida) {
          <span class="lp-slot__hint">{{ medida }}</span>
        }
      </div>
    }
  `
})
export class ImageSlotComponent {
  /** Qué foto va aquí, p. ej. "Mostrador de la tienda". */
  @Input({ required: true }) label!: string;
  /** Tamaño recomendado, p. ej. "1200 × 1500 px". */
  @Input() medida = '';
  @Input() src = '';
  @Input() alt = '';
  /** true para la imagen principal del hero (sin carga diferida). */
  @Input() prioritaria = false;
}
