import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { MetodoPago } from '../../class/models/metodo-pago';

@Injectable({
  providedIn: 'root'
})
export class MetodoPagoService {
  private apiUrl = 'https://guarida-back.onrender.com/api' + '/metodo-pagos'; // Adjust to backend endpoint

  constructor(private http: HttpClient) { }

  getAll(): Observable<MetodoPago[]> {
    return this.http.get<MetodoPago[]>(this.apiUrl);
  }

  getById(id: number): Observable<MetodoPago> {
    return this.http.get<MetodoPago>(`${this.apiUrl}/${id}`);
  }

  create(entity: MetodoPago): Observable<MetodoPago> {
    return this.http.post<MetodoPago>(this.apiUrl, entity);
  }

  update(id: number, entity: MetodoPago): Observable<MetodoPago> {
    return this.http.put<MetodoPago>(`${this.apiUrl}/${id}`, entity);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}

