import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';

import { Producto } from '../../core/class/models/producto';
import { ProductoService } from '../../core/services/productos/producto.service';
import { CarritoService } from '../../core/services/carrito/carrito.service';
import { AuthService } from '../../core/services/auth/auth.service';
import { ImageSlotComponent } from '../../shared/components/image-slot/image-slot.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { SpotlightDirective } from '../../shared/directives/spotlight.directive';
import { CountUpDirective } from '../../shared/directives/count-up.directive';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { OrderBarComponent } from '../../shared/components/order-bar/order-bar.component';
import { avisarAgregado, precioFinal, unidadesDisponibles } from '../../shared/utils/pedido';
import { coincideBusqueda } from '../../shared/utils/busqueda';
import { leerFicha } from '../../shared/utils/ficha-tecnica';
import { CompatibilidadCatalogoService } from '../../core/services/productos-compatibilidad/compatibilidad-catalogo.service';
import { MiAutoComponent } from '../../shared/components/mi-auto/mi-auto.component';

type EstadoCarga = 'cargando' | 'listo' | 'error';
type CampoContacto = 'nombre' | 'telefono' | 'correo' | 'vehiculo' | 'mensaje';

interface Testimonio {
  cita: string;
  nombre: string;
  rol: string;
  foto?: string;
}

/** Marcas de productos.json; se usan si la API todavía no devolvió productos. */
const MARCAS_RESPALDO = ['Bosch', 'Brembo', 'NGK', 'Monroe', 'Gates', 'ACDelco', 'Valeo', 'Denso'];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [DecimalPipe, RouterLink, ReactiveFormsModule, ImageSlotComponent, RevealDirective, SpotlightDirective, CountUpDirective, ProductCardComponent, OrderBarComponent, MiAutoComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  private readonly productoService = inject(ProductoService);
  private readonly carritoService = inject(CarritoService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  readonly authService = inject(AuthService);
  private readonly compat = inject(CompatibilidadCatalogoService);
  /** "Toyota Corolla", "Toyota Yaris"... con repuestos en el catálogo (de producto_compatibilidad). */
  readonly familias = this.compat.familias;
  readonly marquesinaEnPausa = signal(false);
  readonly precioFinal = precioFinal;

  readonly productos = signal<Producto[]>([]);
  readonly estadoCarga = signal<EstadoCarga>('cargando');
  readonly destacados = computed(() => this.productos().filter(producto => this.disponibles(producto) > 0).slice(0, 8));
  readonly productoHero = computed(() => this.destacados()[0] ?? null);
  readonly marcas = computed(() => {
    const nombres = [...new Set(this.productos().map(producto => producto.marcaRepuesto?.nombre ?? '').filter(Boolean))];
    return nombres.length ? nombres : MARCAS_RESPALDO;
  });
  readonly carril = viewChild<ElementRef<HTMLElement>>('carril');

  // Buscador del hero: resultados al instante sobre los productos ya cargados, con "Añadir" directo.
  readonly busqueda = signal('');
  readonly buscadorAbierto = signal(false);
  readonly resultados = computed(() => {
    const termino = this.busqueda().trim();
    if (!termino) return [];
    return this.productos()
      .filter(producto => coincideBusqueda(producto, termino, this.compat.nombresDe(producto.idProducto)))
      .slice(0, 5);
  });
  readonly categorias = computed(() => [...new Set(this.productos().map(producto => producto.categoria?.nombre ?? '').filter(Boolean))]);

  // Pedido en curso (el carrito se guarda en el navegador y sobrevive al login).
  readonly itemsPedido = toSignal(this.carritoService.items$, { initialValue: this.carritoService.obtenerItems() });

  /** Valores de la tabla metodo_pago. */
  readonly metodosPago = ['Efectivo', 'Tarjeta', 'Yape', 'Plin', 'Transferencia'];

  // TODO: testimonios de ejemplo. Reemplazar por testimonios reales (y sus fotos) antes de publicar.
  readonly testimonioPrincipal: Testimonio = {
    cita: 'Pedí las pastillas en la mañana y en la tarde ya estaban separadas con mi nombre.',
    nombre: 'Wilmer Chávez Rojas',
    rol: 'Taxista, Toyota Yaris'
  };
  readonly testimonios: Testimonio[] = [
    {
      cita: 'En el taller ya no llamo para preguntar stock. Lo veo en la web y mando a recoger con el código.',
      nombre: 'Rocío Salazar Meza',
      rol: 'Dueña de taller mecánico'
    },
    {
      cita: 'Me confirmaron que el amortiguador era el de mi Hilux antes de pagar. Así da gusto comprar.',
      nombre: 'Julio Paredes Ccahuana',
      rol: 'Conductor de reparto'
    }
  ];

  readonly contactoForm = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    telefono: ['', [Validators.required, Validators.pattern(/^[0-9 +()-]{7,15}$/)]],
    correo: ['', [Validators.email]],
    vehiculo: [''],
    mensaje: ['', [Validators.required, Validators.minLength(10)]]
  });
  readonly intentoEnvio = signal(false);
  readonly enviando = signal(false);
  readonly nombreEnviado = signal<string | null>(null);

  constructor() {
    this.compat.cargar();
    if (this.authService.obtenerRol() === 'TRABAJADOR') this.router.navigate(['/trabajador/dashboard']);
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.estadoCarga.set('cargando');
    this.productoService.getAll().subscribe({
      next: productos => {
        this.productos.set(productos);
        this.estadoCarga.set('listo');
      },
      error: () => this.estadoCarga.set('error')
    });
  }

  disponibles(producto: Producto): number {
    return unidadesDisponibles(producto);
  }

  /** Visitantes sin sesión y clientes pueden armar un pedido; el personal no. */
  puedePedir(): boolean {
    const rol = this.authService.obtenerRol();
    return rol === null || rol === 'CLIENTE';
  }

  numeroParte(producto: Producto): string | undefined {
    return leerFicha(producto).numeroParte;
  }

  cantidadEnPedido(producto: Producto): number {
    return this.itemsPedido().find(item => item.producto.idProducto === producto.idProducto)?.cantidad ?? 0;
  }

  buscar(evento: Event): void {
    evento.preventDefault();
    const termino = this.busqueda().trim();
    this.buscadorAbierto.set(false);
    this.router.navigate(['/catalogo'], { queryParams: termino ? { busqueda: termino } : {} });
  }

  usarBusquedaRapida(termino: string): void {
    this.busqueda.set(termino);
    document.getElementById('hero-busqueda')?.focus();
  }

  /** Cierra el panel de resultados cuando el foco sale del buscador. */
  alSalirDelBuscador(evento: FocusEvent): void {
    const destino = evento.relatedTarget as Node | null;
    if (!destino || !(evento.currentTarget as HTMLElement).contains(destino)) this.buscadorAbierto.set(false);
  }

  irASeccion(evento: Event, id: string): void {
    evento.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: this.sinMovimiento() ? 'auto' : 'smooth' });
  }

  moverCarril(direccion: 1 | -1): void {
    const carril = this.carril()?.nativeElement;
    if (!carril) return;
    carril.scrollBy({ left: direccion * carril.clientWidth * 0.8, behavior: this.sinMovimiento() ? 'auto' : 'smooth' });
  }

  agregarAlCarrito(producto: Producto): void {
    const agregado = this.carritoService.agregar(producto);
    avisarAgregado(this.messageService, producto, agregado, this.authService.estaAutenticado());
  }

  usarImagenAlternativa(evento: Event): void {
    const imagen = evento.currentTarget;
    if (imagen instanceof HTMLImageElement) imagen.src = '/images/logo.png';
  }

  campoInvalido(campo: CampoContacto): boolean {
    const control = this.contactoForm.controls[campo];
    return control.invalid && (control.touched || this.intentoEnvio());
  }

  enviarContacto(): void {
    this.intentoEnvio.set(true);
    if (this.contactoForm.invalid) {
      this.contactoForm.markAllAsTouched();
      document.querySelector<HTMLElement>('.lp-form .ng-invalid:not(form)')?.focus();
      return;
    }
    this.enviando.set(true);
    const nombre = this.contactoForm.controls.nombre.value.trim().split(' ')[0];
    // TODO: el formulario aún no está conectado. Enviar a un endpoint real (p. ej. POST /api/contacto) o a WhatsApp Business.
    setTimeout(() => {
      this.enviando.set(false);
      this.nombreEnviado.set(nombre);
      this.contactoForm.reset();
      this.intentoEnvio.set(false);
    }, 900);
  }

  escribirOtroMensaje(): void {
    this.nombreEnviado.set(null);
  }

  private sinMovimiento(): boolean {
    return matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
