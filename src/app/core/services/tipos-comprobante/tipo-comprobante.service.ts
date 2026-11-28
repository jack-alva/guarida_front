import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { TipoComprobante } from '../../class/models/tipo-comprobante';

@Injectable({
  providedIn: 'root'
})
export class TipoComprobanteService {
  private apiUrl = 'https://guarida-back.onrender.com/api' + '/tipo-comprobantes'; // Adjust to backend endpoint

  constructor(private http: HttpClient) { }

  getAll(): Observable<TipoComprobante[]> {
    return this.http.get<TipoComprobante[]>(this.apiUrl);
  }

  getById(id: number): Observable<TipoComprobante> {
    return this.http.get<TipoComprobante>(`${this.apiUrl}/${id}`);
  }

  create(entity: TipoComprobante): Observable<TipoComprobante> {
    return this.http.post<TipoComprobante>(this.apiUrl, entity);
  }

  update(id: number, entity: TipoComprobante): Observable<TipoComprobante> {
    return this.http.put<TipoComprobante>(`${this.apiUrl}/${id}`, entity);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}

