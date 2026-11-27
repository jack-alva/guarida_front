import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { AuthService } from '../../../core/services/auth/auth.service';
import { destinoSeguro } from '../../../core/security/auth.guard';
import { ImageSlotComponent } from '../../../shared/components/image-slot/image-slot.component';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    ImageSlotComponent
  ],
  templateUrl: './login.component.html'
})
export class LoginComponent {

  correo = '';
  password = '';
  mostrarPassword = false;

  error = '';
  cargando = false;

  /** true si llegó aquí desde el carrito (guard con returnUrl). */
  get vieneDelPedido(): boolean {
    return (this.route.snapshot.queryParamMap.get('returnUrl') ?? '').startsWith('/carrito');
  }

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  iniciarSesion(): void {

    this.error = '';
    if (!this.correo.trim() || !this.password) {
      this.error = 'Escribe tu correo y tu contraseña.';
      return;
    }

    this.cargando = true;
    this.authService.login(this.correo, this.password).subscribe({
      next: () => {
        this.cargando = false;
        const rol = this.authService.obtenerRol();
        const destino = destinoSeguro(this.route.snapshot.queryParamMap.get('returnUrl'));
        if (rol === 'CLIENTE' && destino) { this.router.navigateByUrl(destino); return; }
        this.router.navigate(rol === 'TRABAJADOR' || rol === 'ADMINISTRADOR' ? ['/trabajador/dashboard'] : ['/home']);
      },
      error: error => {
        this.cargando = false;
        this.error = error?.error?.mensaje ?? 'No se pudo iniciar sesión. Revisa el correo y la contraseña.';
      }
    });
  }
}
