import { Component, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { esRutaCliente } from '../nav-bar/nav-bar.component';

@Component({
    selector: 'app-footer',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './footer.component.html'
})
export class FooterComponent {
  /** Las páginas del cliente usan el pie completo; el panel conserva su pie legal compacto. */
  readonly esTemaCliente = signal(esRutaCliente(inject(DOCUMENT).location?.pathname ?? ''));
  readonly anio = new Date().getFullYear();

  constructor() {
    inject(Router).events
      .pipe(filter((evento): evento is NavigationEnd => evento instanceof NavigationEnd))
      .subscribe(evento => this.esTemaCliente.set(esRutaCliente(evento.urlAfterRedirects)));
  }
}
