import { Component, Input, computed, inject, signal } from '@angular/core';

import { CompatibilidadCatalogoService } from '../../../core/services/productos-compatibilidad/compatibilidad-catalogo.service';
import { MiAutoService } from '../../../core/services/productos-compatibilidad/mi-auto.service';

/**
 * "Mi auto": el cliente elige marca y modelo una vez y el catálogo le marca qué le sirve.
 * Los modelos salen de producto_compatibilidad (solo los que tienen repuestos). Estilos: lp-auto.
 */
@Component({
  selector: 'app-mi-auto',
  standalone: true,
  template: `
    <div class="lp-auto" [class.is-set]="miAuto.auto()">
      @if (editando()) {
        <form class="lp-auto__form" (submit)="$event.preventDefault(); guardar()">
          <label class="lp-auto__field">
            <span>Marca</span>
            <span class="lp-select-wrap">
              <select class="lp-select" [value]="marca()" (change)="elegirMarca($any($event.target).value)" [disabled]="!marcas().length">
                <option value="" disabled>{{ compat.listo() ? 'Elige la marca' : 'Cargando...' }}</option>
                @for (opcion of marcas(); track opcion) { <option [value]="opcion">{{ opcion }}</option> }
              </select>
              <i class="pi pi-chevron-down" aria-hidden="true"></i>
            </span>
          </label>
          <label class="lp-auto__field">
            <span>Modelo y años</span>
            <span class="lp-select-wrap">
              <select class="lp-select" [value]="idModelo()" (change)="idModelo.set($any($event.target).value)" [disabled]="!marca()">
                <option value="" disabled>Elige el modelo</option>
                @for (opcion of modelosDeMarca(); track opcion.idModelo) { <option [value]="opcion.idModelo">{{ opcion.modelo }}</option> }
              </select>
              <i class="pi pi-chevron-down" aria-hidden="true"></i>
            </span>
          </label>
          <div class="lp-auto__actions">
            <button type="submit" class="lp-btn lp-btn--primary lp-btn--sm" [disabled]="!idModelo()">Guardar</button>
            <button type="button" class="lp-btn lp-btn--ghost lp-btn--sm" (click)="editando.set(false)">Cancelar</button>
            @if (miAuto.auto()) {
              <button type="button" class="lp-link lp-link--muted lp-auto__remove" (click)="quitar()">Quitar mi auto</button>
            }
          </div>
        </form>
      } @else if (miAuto.auto(); as auto) {
        <span class="lp-auto__icon"><i class="pi pi-car" aria-hidden="true"></i></span>
        <span class="lp-auto__text">
          <span class="lp-auto__label">Mi auto</span>
          <strong>{{ auto.nombre }}</strong>
        </span>
        <button type="button" class="lp-btn lp-btn--ghost lp-btn--sm" (click)="abrir()">Cambiar</button>
      } @else {
        <span class="lp-auto__icon"><i class="pi pi-car" aria-hidden="true"></i></span>
        <span class="lp-auto__text">
          <strong>¿Qué auto tienes?</strong>
          <span class="lp-auto__label">{{ ayuda }}</span>
        </span>
        <button type="button" class="lp-btn lp-btn--primary lp-btn--sm" (click)="abrir()">Elegir mi auto</button>
      }
    </div>
  `
})
export class MiAutoComponent {
  /** Texto bajo la pregunta cuando aún no hay auto elegido. */
  @Input() ayuda = 'Te mostramos solo los repuestos que le sirven.';

  readonly compat = inject(CompatibilidadCatalogoService);
  readonly miAuto = inject(MiAutoService);

  readonly editando = signal(false);
  readonly marca = signal('');
  readonly idModelo = signal('');

  readonly marcas = computed(() => [...new Set(this.compat.modelos().map(m => m.marca))]);
  readonly modelosDeMarca = computed(() => this.compat.modelos().filter(m => m.marca === this.marca()));

  constructor() {
    this.compat.cargar();
  }

  abrir(): void {
    const actual = this.compat.modelos().find(m => m.idModelo === this.miAuto.auto()?.idModelo);
    this.marca.set(actual?.marca ?? '');
    this.idModelo.set(actual ? String(actual.idModelo) : '');
    this.editando.set(true);
  }

  elegirMarca(marca: string): void {
    this.marca.set(marca);
    this.idModelo.set('');
  }

  quitar(): void {
    this.miAuto.quitar();
    this.editando.set(false);
  }

  guardar(): void {
    const modelo = this.compat.modelos().find(m => String(m.idModelo) === this.idModelo());
    if (!modelo) return;
    this.miAuto.elegir({ idModelo: modelo.idModelo, nombre: modelo.nombre });
    this.editando.set(false);
  }
}
