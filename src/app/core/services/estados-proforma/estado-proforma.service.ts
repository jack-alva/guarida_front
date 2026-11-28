import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { EstadoProforma } from '../../class/models/estado-proforma';

@Injectable({
  providedIn: 'root'
})
export class EstadoProformaService {
  private apiUrl = 'https://guarida-back.onrender.com/api' + '/estado-proformas'; // Adjust to backend endpoint

  constructor(private http: HttpClient) { }

  getAll(): Observable<EstadoProforma[]> {
    return this.http.get<EstadoProforma[]>(this.apiUrl);
  }

  getById(id: number): Observable<EstadoProforma> {
    return this.http.get<EstadoProforma>(`${this.apiUrl}/${id}`);
  }

  create(entity: EstadoProforma): Observable<EstadoProforma> {
    return this.http.post<EstadoProforma>(this.apiUrl, entity);
  }

  update(id: number, entity: EstadoProforma): Observable<EstadoProforma> {
    return this.http.put<EstadoProforma>(`${this.apiUrl}/${id}`, entity);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}

