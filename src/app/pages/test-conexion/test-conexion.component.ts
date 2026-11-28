
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  HttpClient,
  HttpErrorResponse
} from '@angular/common/http';
import { ButtonModule } from 'primeng/button';
import {
  catchError,
  finalize,
  throwError,
  timeout
} from 'rxjs';

interface ConnectionResult {
  api: string;
  baseDatos: string;
  mensaje: string;
  fechaHora: string;
}

@Component({
  selector: 'app-test-conexion',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  templateUrl: './test-conexion.component.html'
})
export class TestConexionComponent {

  cargando = false;
  respuesta: ConnectionResult | null = null;
  error = '';

  constructor(private http: HttpClient) {}

  comprobar(): void {
    console.log('1. Botón presionado');

    this.cargando = true;
    this.respuesta = null;
    this.error = '';

    console.log('2. Iniciando petición HTTP');

    this.http
      .get<ConnectionResult>(
        'https://guarida-back.onrender.com/api/test/conexion'
      )
      .pipe(
        timeout(10000),

        catchError((fallo: unknown) => {
          console.error('3. ERROR HTTP:', fallo);

          if (fallo instanceof HttpErrorResponse) {

            if (fallo.status === 0) {
              this.error =
                'No se pudo conectar con Spring Boot. ' +
                'Comprueba que el backend esté ejecutándose en https://guarida-back.onrender.com.';
            } else {
              this.error =
                `Spring Boot respondió con HTTP ${fallo.status}: ` +
                `${fallo.message}`;
            }

          } else {
            this.error =
              'La petición tardó demasiado o ocurrió un error inesperado.';
          }

          return throwError(() => fallo);
        }),

        finalize(() => {
          console.log('4. FINALIZE');
          this.cargando = false;
        })
      )
      .subscribe({
        next: (data) => {
          console.log('5. RESPUESTA:', data);
          this.respuesta = data;
        },

        error: (error) => {
          console.error('6. SUBSCRIBE ERROR:', error);
        },

        complete: () => {
          console.log('7. COMPLETE');
        }
      });
  }
}