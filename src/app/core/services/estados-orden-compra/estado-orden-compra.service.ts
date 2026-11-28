import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { EstadoOrdenCompra } from '../../class/models/estado-orden-compra';

@Injectable({
  providedIn: 'root'
})
export class EstadoOrdenCompraService {
  private apiUrl = 'https://guarida-back.onrender.com/api' + '/estado-orden-compras'; // Adjust to backend endpoint

  constructor(private http: HttpClient) { }

  getAll(): Observable<EstadoOrdenCompra[]> {
    return this.http.get<EstadoOrdenCompra[]>(this.apiUrl);
  }

  getById(id: number): Observable<EstadoOrdenCompra> {
    return this.http.get<EstadoOrdenCompra>(`${this.apiUrl}/${id}`);
  }

  create(entity: EstadoOrdenCompra): Observable<EstadoOrdenCompra> {
    return this.http.post<EstadoOrdenCompra>(this.apiUrl, entity);
  }

  update(id: number, entity: EstadoOrdenCompra): Observable<EstadoOrdenCompra> {
    return this.http.put<EstadoOrdenCompra>(`${this.apiUrl}/${id}`, entity);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}

