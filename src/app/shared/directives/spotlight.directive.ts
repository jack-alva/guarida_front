import { Directive, ElementRef, OnDestroy, afterNextRender, inject } from '@angular/core';

/**
 * Escribe la posición del puntero en las variables CSS --mx / --my del elemento
 * para que su ::after dibuje una luz que lo sigue. El listener es nativo para no
 * disparar la detección de cambios de Angular en cada movimiento.
 */
@Directive({ selector: '[appSpotlight]', standalone: true })
export class SpotlightDirective implements OnDestroy {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private quitarListener?: () => void;

  constructor() {
    afterNextRender(() => {
      if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      const elemento = this.elementRef.nativeElement;
      const mover = (evento: PointerEvent) => {
        const caja = elemento.getBoundingClientRect();
        elemento.style.setProperty('--mx', `${evento.clientX - caja.left}px`);
        elemento.style.setProperty('--my', `${evento.clientY - caja.top}px`);
      };
      elemento.addEventListener('pointermove', mover, { passive: true });
      this.quitarListener = () => elemento.removeEventListener('pointermove', mover);
    });
  }

  ngOnDestroy(): void {
    this.quitarListener?.();
  }
}
