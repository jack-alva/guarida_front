import { Directive, ElementRef, Input, OnDestroy, afterNextRender, inject } from '@angular/core';

/**
 * Hace aparecer el elemento (fundido + desplazamiento) la primera vez que entra en pantalla.
 * Solo actúa en el navegador y respeta prefers-reduced-motion; los estilos están en landing.css.
 */
@Directive({ selector: '[appReveal]', standalone: true })
export class RevealDirective implements OnDestroy {
  /** Retraso en milisegundos, para escalonar varios elementos. */
  @Input() revealDelay = 0;

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private observer?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      const elemento = this.elementRef.nativeElement;
      if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      elemento.style.setProperty('--reveal-delay', `${this.revealDelay}ms`);
      elemento.classList.add('reveal-pending');
      this.observer = new IntersectionObserver(entradas => {
        if (!entradas.some(entrada => entrada.isIntersecting)) return;
        elemento.classList.add('reveal-done');
        this.observer?.disconnect();
      }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      this.observer.observe(elemento);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
