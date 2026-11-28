import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Usuario } from '../../class/auth/usuario';
import { AuthResponse } from '../../class/dto/api-responses';
import { RegisterRequest } from '../../class/dto/api-requests';
import { ROLES, RolNombre } from '../../class/models/table-enums';

export type { AuthResponse } from '../../class/dto/api-responses';

export type RegistroUsuario = RegisterRequest;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = 'https://guarida-back.onrender.com/api/auth';
  private readonly tokenKey = 'repuestos_token';
  private usuarioActual: Usuario | null = null;

  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: object) {
    if (!isPlatformBrowser(platformId)) return;
    const storedUser = localStorage.getItem('usuario');
    if (storedUser && localStorage.getItem(this.tokenKey)) {
      try { this.usuarioActual = JSON.parse(storedUser) as Usuario; }
      catch { this.logout(); }
    }
  }

  login(correo: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { correo, password })
      .pipe(tap(response => this.guardarSesion(response)));
  }

  registrar(usuario: RegistroUsuario): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, usuario)
      .pipe(tap(response => this.guardarSesion(response)));
  }

  logout(): void {
    this.usuarioActual = null;
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem('usuario');
    }
  }

  estaAutenticado(): boolean {
    return isPlatformBrowser(this.platformId) && !!localStorage.getItem(this.tokenKey) && this.usuarioActual !== null;
  }
  obtenerUsuario(): Usuario | null { return this.usuarioActual; }
  obtenerToken(): string | null { return isPlatformBrowser(this.platformId) ? localStorage.getItem(this.tokenKey) : null; }
  obtenerRol(): 'CLIENTE' | 'TRABAJADOR' | 'ADMINISTRADOR' | null {
    const name = this.usuarioActual?.rolNombre ?? this.usuarioActual?.rol?.nombre;
    return name === 'CLIENTE' || name === 'TRABAJADOR' || name === 'ADMINISTRADOR' ? name : null;
  }

  private guardarSesion(response: AuthResponse): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const rol = response.roles.find((nombre): nombre is RolNombre => ROLES.includes(nombre as RolNombre)) ?? 'CLIENTE';
    this.usuarioActual = {
      idUsuario: response.idUsuario,
      nombre: response.nombre,
      apellido: response.apellido,
      correo: response.correo,
      rolNombre: rol,
      rol: { nombre: rol }
    };
    localStorage.setItem(this.tokenKey, response.token);
    localStorage.setItem('usuario', JSON.stringify(this.usuarioActual));
  }
}
