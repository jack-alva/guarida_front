import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';

import { CommonModule, DOCUMENT } from '@angular/common';

import { AuthService } from '../../core/services/auth/auth.service';
import { CarritoService } from '../../core/services/carrito/carrito.service';
import { ButtonModule } from 'primeng/button';
import { filter } from 'rxjs';
import { SearchBarComponent } from '../search-bar/search-bar.component';
import { conIgv } from '../../shared/utils/pedido';

@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    ButtonModule,
    SearchBarComponent
  ],
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.css'
})
export class NavBarComponent implements OnInit {

  cantidadCarrito = 0;
  totalCarrito = 0;
  mostrarBuscador = false;

  /** Todas las páginas del cliente usan la barra oscura (lp-nav); el panel del trabajador mantiene su barra oscura. */
  readonly esTemaCliente = signal(esRutaCliente(inject(DOCUMENT).location?.pathname ?? ''));
  readonly menuAbierto = signal(false);

  constructor(
    public authService: AuthService,
    private carritoService: CarritoService,
    private router: Router
  ) {}

  ngOnInit(): void {

    this.carritoService.items$.subscribe(() => {

      this.cantidadCarrito =
        this.carritoService.obtenerCantidad();

      // Total con IGV: es lo que el cliente pagará en tienda (igual que en el carrito).
      this.totalCarrito =
        conIgv(this.carritoService.obtenerTotal());

    });
    this.mostrarBuscador = this.esRutaConBusqueda(this.router.url);
    this.router.events.pipe(filter((evento): evento is NavigationEnd => evento instanceof NavigationEnd)).subscribe(evento => {
      this.mostrarBuscador = this.esRutaConBusqueda(evento.urlAfterRedirects);
      this.esTemaCliente.set(esRutaCliente(evento.urlAfterRedirects));
      this.menuAbierto.set(false);
    });

  }

  enlaces(): EnlaceNav[] {
    const enlaces: EnlaceNav[] = [
      { texto: 'Catálogo', ruta: '/catalogo' },
      { texto: 'Cómo funciona', ancla: 'como-funciona' },
      { texto: 'Contacto', ancla: 'contacto' }
    ];
    if (this.authService.obtenerRol() === 'CLIENTE') enlaces.push({ texto: 'Mis proformas', ruta: '/proformas' });
    return enlaces;
  }

  inicial(): string {
    return (this.authService.obtenerUsuario()?.nombre ?? '?').charAt(0).toUpperCase();
  }

  /** En la portada baja hasta la sección; desde otra página navega a /home#seccion. */
  irASeccion(evento: Event, id: string): void {
    evento.preventDefault();
    this.menuAbierto.set(false);
    const seccion = document.getElementById(id);
    if (!seccion) {
      this.router.navigate(['/home'], { fragment: id });
      return;
    }
    const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
    seccion.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth' });
  }

  logout(): void {

    this.authService.logout();

    this.router.navigate(['/home']);

  }

  rutaPanel(): string {
    const rol = this.authService.obtenerRol();
    return rol === 'TRABAJADOR' || rol === 'ADMINISTRADOR' ? '/trabajador/dashboard' : '/mi-cuenta';
  }

  rutaPrincipal(): string { 
    return this.authService.obtenerRol() === 'TRABAJADOR' ? '/trabajador/dashboard' : '/home'; 
  }

  private esRutaConBusqueda(url: string): boolean {
    return url.startsWith('/home') || url.startsWith('/catalogo');
  }
}

interface EnlaceNav {
  texto: string;
  ruta?: string;
  ancla?: string;
}

/** Rutas con el tema cliente (todo menos el panel /trabajador). */
export function esRutaCliente(url: string): boolean {
  return !url.startsWith('/trabajador');
}
