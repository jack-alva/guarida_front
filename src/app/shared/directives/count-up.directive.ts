import { Directive, ElementRef, Input, OnDestroy, afterNextRender, inject } from '@angular/core';

/**
 * Cuenta de 0 hasta el valor indicado cuando el elemento entra en pantalla.
 * El valor final debe estar ya escrito en la plantilla (sin interpolación), así
 * se ve correcto sin JavaScript, con movimiento reducido o si ya estaba visible.
 */
@Directive({ selector: '[appCountUp]', standalone: true })
export class CountUpDirective implements OnDestroy {
  @Input({ required: true }) appCountUp!: number;
  @Input() countUpMs = 1200;

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private observer?: IntersectionObserver;
  private frame = 0;

  constructor() {
    afterNextRender(() => {
      const elemento = this.elementRef.nativeElement;
      const yaVisible = elemento.getBoundingClientRect().top < window.innerHeight;
      if (yaVisible || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      elemento.textContent = '0';
      this.observer = new IntersectionObserver(entradas => {
        if (!entradas.some(entrada => entrada.isIntersecting)) return;
        this.observer?.disconnect();
        const inicio = performance.now();
        const paso = (ahora: number) => {
          const avance = Math.min(1, (ahora - inicio) / this.countUpMs);
          const suavizado = 1 - Math.pow(1 - avance, 3);
          elemento.textContent = String(Math.round(this.appCountUp * suavizado));
          if (avance < 1) this.frame = requestAnimationFrame(paso);
        };
        this.frame = requestAnimationFrame(paso);
      }, { threshold: 0.6 });
      this.observer.observe(elemento);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    cancelAnimationFrame(this.frame);
  }
}
