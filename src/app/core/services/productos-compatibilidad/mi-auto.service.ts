import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface MiAuto {
  idModelo: number;
  /** "Toyota Corolla ZZE122 1.8 (2001-2007)". */
  nombre: string;
}

/** El auto del cliente, elegido una vez y recordado en el navegador. */
@Injectable({ providedIn: 'root' })
export class MiAutoService {
  private readonly storageKey = 'laguarida_mi_auto';
  private readonly esNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  readonly auto = signal<MiAuto | null>(this.leer());

  elegir(auto: MiAuto): void {
    this.auto.set(auto);
    if (this.esNavegador) localStorage.setItem(this.storageKey, JSON.stringify(auto));
  }

  quitar(): void {
    this.auto.set(null);
    if (this.esNavegador) localStorage.removeItem(this.storageKey);
  }

  private leer(): MiAuto | null {
    if (!this.esNavegador) return null;
    try {
      const guardado = localStorage.getItem(this.storageKey);
      return guardado ? JSON.parse(guardado) as MiAuto : null;
    } catch {
      return null;
    }
  }
}
