import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { OrdenCompra } from '../../class/models/orden-compra';

@Injectable({
  providedIn: 'root'
})
export class OrdenCompraService {
  private apiUrl = 'https://guarida-back.onrender.com/api' + '/orden-compras'; // Adjust to backend endpoint

  constructor(private http: HttpClient) { }

  getAll(): Observable<OrdenCompra[]> {
    return this.http.get<OrdenCompra[]>(this.apiUrl);
  }

  getById(id: number): Observable<OrdenCompra> {
    return this.http.get<OrdenCompra>(`${this.apiUrl}/${id}`);
  }

  create(entity: OrdenCompra): Observable<OrdenCompra> {
    return this.http.post<OrdenCompra>(this.apiUrl, entity);
  }

  update(id: number, entity: OrdenCompra): Observable<OrdenCompra> {
    return this.http.put<OrdenCompra>(`${this.apiUrl}/${id}`, entity);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}

