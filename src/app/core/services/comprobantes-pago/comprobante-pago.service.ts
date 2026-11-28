import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ComprobantePago } from '../../class/models/comprobante-pago';

@Injectable({
  providedIn: 'root'
})
export class ComprobantePagoService {
  private apiUrl = 'https://guarida-back.onrender.com/api' + '/comprobante-pagos'; // Adjust to backend endpoint

  constructor(private http: HttpClient) { }

  getAll(): Observable<ComprobantePago[]> {
    return this.http.get<ComprobantePago[]>(this.apiUrl);
  }

  getById(id: number): Observable<ComprobantePago> {
    return this.http.get<ComprobantePago>(`${this.apiUrl}/${id}`);
  }

  create(entity: ComprobantePago): Observable<ComprobantePago> {
    return this.http.post<ComprobantePago>(this.apiUrl, entity);
  }

  update(id: number, entity: ComprobantePago): Observable<ComprobantePago> {
    return this.http.put<ComprobantePago>(`${this.apiUrl}/${id}`, entity);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}

