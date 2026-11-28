import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Proforma } from '../../class/models/proforma';
import { CarritoService } from '../carrito/carrito.service';
import { EstadoProformaNombre } from '../../class/models/table-enums';

interface ReservaRequest {
  detalles: Array<{ productoId: number; cantidad: number }>;
  vehiculoCliente?: string;
  whatsapp?: string;
}

@Injectable({ providedIn: 'root' })
export class ProformaService {
  private readonly apiUrl = 'https://guarida-back.onrender.com/api/proformas';

  constructor(private readonly http: HttpClient, private readonly carritoService: CarritoService) {}

  generarProforma(extra: { vehiculoCliente?: string; whatsapp?: string } = {}): Observable<Proforma> {
    const request: ReservaRequest = {
      detalles: this.carritoService.obtenerItems().map(item => ({
        productoId: item.producto.idProducto!,
        cantidad: item.cantidad
      })),
      vehiculoCliente: extra.vehiculoCliente?.trim() || undefined,
      whatsapp: extra.whatsapp?.trim() || undefined
    };
    return this.http.post<Proforma>(`${this.apiUrl}/reservar`, request)
      .pipe(tap(() => this.carritoService.limpiar()));
  }

  obtenerProformasUsuario(): Observable<Proforma[]> {
    // El backend devuelve solo las del cliente autenticado y todas al personal.
    return this.http.get<Proforma[]>(this.apiUrl);
  }

  obtenerTodas(): Observable<Proforma[]> {
    return this.http.get<Proforma[]>(this.apiUrl);
  }

  obtenerPorCodigo(codigo: string): Observable<Proforma> {
    return this.http.get<Proforma>(`${this.apiUrl}/codigo/${encodeURIComponent(codigo)}`);
  }

  actualizarEstado(idProforma: number, estado: EstadoProformaNombre): Observable<Proforma> {
    return this.http.patch<Proforma>(`${this.apiUrl}/${idProforma}/estado`, { nombre: estado });
  }

  registrarPago(idProforma: number): Observable<Proforma> {
    return this.actualizarEstado(idProforma, 'ENTREGADO');
  }
}
