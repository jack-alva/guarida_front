import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { DetalleOrdenCompra } from '../../class/models/detalle-orden-compra';

@Injectable({
  providedIn: 'root'
})
export class DetalleOrdenCompraService {
  private apiUrl = 'https://guarida-back.onrender.com/api' + '/detalle-orden-compras'; // Adjust to backend endpoint

  constructor(private http: HttpClient) { }

  getAll(): Observable<DetalleOrdenCompra[]> {
    return this.http.get<DetalleOrdenCompra[]>(this.apiUrl);
  }

  getById(id: number): Observable<DetalleOrdenCompra> {
    return this.http.get<DetalleOrdenCompra>(`${this.apiUrl}/${id}`);
  }

  create(entity: DetalleOrdenCompra): Observable<DetalleOrdenCompra> {
    return this.http.post<DetalleOrdenCompra>(this.apiUrl, entity);
  }

  update(id: number, entity: DetalleOrdenCompra): Observable<DetalleOrdenCompra> {
    return this.http.put<DetalleOrdenCompra>(`${this.apiUrl}/${id}`, entity);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}

