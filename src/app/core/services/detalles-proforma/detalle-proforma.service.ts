import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DetalleProforma } from '../../class/models/detalle-proforma';

@Injectable({ providedIn: 'root' })
export class DetalleProformaService {
  private readonly apiUrl = 'https://guarida-back.onrender.com/api/detalle-proformas';
  constructor(private http: HttpClient) {}
  getAll(): Observable<DetalleProforma[]> { return this.http.get<DetalleProforma[]>(this.apiUrl); }
  getById(id: number): Observable<DetalleProforma> { return this.http.get<DetalleProforma>(`${this.apiUrl}/${id}`); }
  create(entity: DetalleProforma): Observable<DetalleProforma> { return this.http.post<DetalleProforma>(this.apiUrl, entity); }
  update(id: number, entity: DetalleProforma): Observable<DetalleProforma> { return this.http.put<DetalleProforma>(`${this.apiUrl}/${id}`, entity); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}
