import { Injectable, computed, inject, signal } from '@angular/core';

import { ProductoCompatibilidadService } from './producto-compatibilidad.service';

export interface VehiculoCompatible {
  idModelo: number;
  marca: string;
  /** Modelo con generación y años, p. ej. "Hilux (2004-2011)". */
  modelo: string;
  /** "Toyota Hilux (2004-2011)". */
  nombre: string;
  /** Marca y modelo base, p. ej. "Toyota Hilux", para agrupar y buscar. */
  familia: string;
}

/**
 * Vehículos compatibles por producto (tabla producto_compatibilidad), cargados una sola vez
 * y compartidos por catálogo, tarjetas, portada y "Mi auto".
 */
@Injectable({ providedIn: 'root' })
export class CompatibilidadCatalogoService {
  private readonly api = inject(ProductoCompatibilidadService);
  private readonly porProducto = signal<Map<number, VehiculoCompatible[]>>(new Map());
  private pedido = false;

  readonly listo = signal(false);

  /** Modelos que tienen al menos un repuesto, ordenados por marca y nombre. */
  readonly modelos = computed(() => {
    const unicos = new Map<number, VehiculoCompatible>();
    for (const lista of this.porProducto().values()) for (const v of lista) unicos.set(v.idModelo, v);
    return [...unicos.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  });

  /** "Toyota Corolla", "Toyota Yaris"... con cuántos repuestos hay para cada una. */
  readonly familias = computed(() => {
    const conteo = new Map<string, Set<number>>();
    for (const [idProducto, lista] of this.porProducto()) {
      for (const v of lista) conteo.set(v.familia, (conteo.get(v.familia) ?? new Set()).add(idProducto));
    }
    return [...conteo].map(([familia, productos]) => ({ familia, cantidad: productos.size }))
      .sort((a, b) => b.cantidad - a.cantidad || a.familia.localeCompare(b.familia, 'es'));
  });

  vehiculosDe(idProducto?: number): VehiculoCompatible[] {
    this.cargar();
    return idProducto === undefined ? [] : this.porProducto().get(idProducto) ?? [];
  }

  nombresDe(idProducto?: number): string[] {
    return this.vehiculosDe(idProducto).map(v => v.nombre);
  }

  cargar(): void {
    if (this.pedido) return;
    this.pedido = true;
    this.api.getAll().subscribe({
      next: filas => {
        const mapa = new Map<number, VehiculoCompatible[]>();
        for (const fila of filas) {
          const idProducto = fila.producto?.idProducto;
          const m = fila.modeloVehiculo;
          if (idProducto === undefined || m?.idModeloVehiculo === undefined) continue;
          const marca = m.marcaVehiculo?.nombre ?? '';
          const vehiculo: VehiculoCompatible = {
            idModelo: m.idModeloVehiculo,
            marca,
            modelo: m.nombreModelo,
            nombre: [marca, m.nombreModelo].filter(Boolean).join(' '),
            familia: [marca, m.nombreModelo.split(' ')[0]].filter(Boolean).join(' ')
          };
          mapa.set(idProducto, [...(mapa.get(idProducto) ?? []), vehiculo]);
        }
        this.porProducto.set(mapa);
        this.listo.set(true);
      },
      // Sin conexión: no se reintenta en cada render; las fichas muestran el aviso "consúltanos".
      error: () => this.listo.set(true)
    });
  }
}
