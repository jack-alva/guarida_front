import { Component, WritableSignal, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Producto } from '../../core/class/models/producto';
import { ProductoService } from '../../core/services/productos/producto.service';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { OrderBarComponent } from '../../shared/components/order-bar/order-bar.component';
import { precioFinal, unidadesDisponibles } from '../../shared/utils/pedido';
import { coincideBusqueda } from '../../shared/utils/busqueda';
import { CompatibilidadCatalogoService } from '../../core/services/productos-compatibilidad/compatibilidad-catalogo.service';
import { MiAutoService } from '../../core/services/productos-compatibilidad/mi-auto.service';
import { MiAutoComponent } from '../../shared/components/mi-auto/mi-auto.component';

type Orden = 'relevancia' | 'precio-asc' | 'precio-desc' | 'nombre';
interface Opcion { nombre: string; cantidad: number; }

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [RouterLink, ProductCardComponent, OrderBarComponent, MiAutoComponent],
  templateUrl: './catalogo.component.html'
})
export class CatalogoComponent {
  private readonly productoService = inject(ProductoService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly compat = inject(CompatibilidadCatalogoService);
  readonly miAuto = inject(MiAutoService);

  readonly productos = signal<Producto[]>([]);
  readonly estado = signal<'cargando' | 'listo' | 'error'>('cargando');

  readonly busqueda = signal('');
  readonly categoria = signal('');
  readonly marca = signal('');
  readonly soloStock = signal(false);
  readonly orden = signal<Orden>('relevancia');
  readonly filtrosAbiertos = signal(false);
  /** Con un auto elegido, por defecto solo se ve lo que le sirve. */
  readonly soloMiAuto = signal(true);

  readonly ordenes: { valor: Orden; texto: string }[] = [
    { valor: 'relevancia', texto: 'Destacados' },
    { valor: 'precio-asc', texto: 'Precio: menor a mayor' },
    { valor: 'precio-desc', texto: 'Precio: mayor a menor' },
    { valor: 'nombre', texto: 'Nombre: A a Z' }
  ];

  readonly categorias = computed(() => this.contar(producto => producto.categoria?.nombre));
  readonly marcas = computed(() => this.contar(producto => producto.marcaRepuesto?.nombre));

  /** Productos que le sirven al auto elegido (según producto_compatibilidad). */
  readonly paraMiAuto = computed(() => {
    const auto = this.miAuto.auto();
    if (!auto) return null;
    return new Set(this.productos()
      .filter(producto => this.compat.vehiculosDe(producto.idProducto).some(v => v.idModelo === auto.idModelo))
      .map(producto => producto.idProducto));
  });

  readonly filtrados = computed(() => {
    const termino = this.busqueda();
    const deMiAuto = this.soloMiAuto() ? this.paraMiAuto() : null;
    const lista = this.productos().filter(producto =>
      coincideBusqueda(producto, termino, this.compat.nombresDe(producto.idProducto)) &&
      (!deMiAuto || deMiAuto.has(producto.idProducto)) &&
      (!this.categoria() || producto.categoria?.nombre === this.categoria()) &&
      (!this.marca() || producto.marcaRepuesto?.nombre === this.marca()) &&
      (!this.soloStock() || unidadesDisponibles(producto) > 0));

    const precio = (producto: Producto) => precioFinal(producto);
    switch (this.orden()) {
      case 'precio-asc': return [...lista].sort((a, b) => precio(a) - precio(b));
      case 'precio-desc': return [...lista].sort((a, b) => precio(b) - precio(a));
      case 'nombre': return [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
      // Destacados: primero lo que hay en stock, manteniendo el orden del catálogo.
      default: return [...lista].sort((a, b) => Number(unidadesDisponibles(b) > 0) - Number(unidadesDisponibles(a) > 0));
    }
  });

  readonly filtrosActivos = computed(() => [this.categoria(), this.marca(), this.soloStock()].filter(Boolean).length);

  constructor() {
    this.compat.cargar();
    this.route.queryParamMap.subscribe(params => this.busqueda.set(params.get('busqueda') ?? ''));
    this.cargar();
  }

  cargar(): void {
    this.estado.set('cargando');
    this.productoService.getAll().subscribe({
      next: productos => {
        this.productos.set(productos);
        this.estado.set('listo');
      },
      error: () => this.estado.set('error')
    });
  }

  alternar(filtro: WritableSignal<string>, valor: string): void {
    filtro.set(filtro() === valor ? '' : valor);
  }

  /** Lleva la búsqueda a la URL (para compartirla o volver con el botón atrás). */
  fijarBusquedaEnUrl(): void {
    const termino = this.busqueda().trim();
    this.router.navigate([], { relativeTo: this.route, queryParams: { busqueda: termino || null }, replaceUrl: true });
  }

  borrarBusqueda(): void {
    this.busqueda.set('');
    this.fijarBusquedaEnUrl();
  }

  limpiarFiltros(): void {
    this.categoria.set('');
    this.marca.set('');
    this.soloStock.set(false);
  }

  limpiarTodo(): void {
    this.soloMiAuto.set(false);
    this.limpiarFiltros();
    this.borrarBusqueda();
  }

  private contar(valor: (producto: Producto) => string | undefined): Opcion[] {
    const conteo = new Map<string, number>();
    for (const producto of this.productos()) {
      const nombre = valor(producto);
      if (nombre) conteo.set(nombre, (conteo.get(nombre) ?? 0) + 1);
    }
    return [...conteo].map(([nombre, cantidad]) => ({ nombre, cantidad })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }
}
