import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { AuthService } from '../../../core/services/auth/auth.service';
import { destinoSeguro } from '../../../core/security/auth.guard';
import { ImageSlotComponent } from '../../../shared/components/image-slot/image-slot.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    ImageSlotComponent
  ],
  templateUrl: './register.component.html'
})
export class RegisterComponent {

  nombre = '';
  apellido = '';
  correo = '';
  password = '';
  dni = '';
  telefono = '';
  mostrarPassword = false;

  error = '';
  cargando = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  registrar(): void {

    this.error = '';

    if (
      !this.nombre ||
      !this.apellido ||
      !this.correo ||
      !this.password || !this.dni || !this.telefono
    ) {

      this.error =
        'Completa todos los campos.';

      return;
    }

    if (!/^\d{8}$/.test(this.dni.trim())) { this.error = 'El DNI debe tener 8 dígitos.'; return; }
    if (this.password.length < 6) { this.error = 'La contraseña debe tener al menos 6 caracteres.'; return; }

    this.cargando = true;
    this.authService.registrar({
      nombre: this.nombre.trim(), apellido: this.apellido.trim(), correo: this.correo.trim(),
      password: this.password, dni: this.dni || undefined, telefono: this.telefono || undefined
    }).subscribe({
      next: () => {
        this.cargando = false;
        this.router.navigateByUrl(destinoSeguro(this.route.snapshot.queryParamMap.get('returnUrl')) ?? '/home');
      },
      error: error => {
        this.cargando = false;
        this.error = error?.error?.mensaje ?? 'No se pudo crear la cuenta. Verifica los datos e intenta nuevamente.';
      }
    });

  }
}

