import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ProductoCompatibilidad } from '../../class/models/producto-compatibilidad';

@Injectable({
  providedIn: 'root'
})
export class ProductoCompatibilidadService {
  private apiUrl = 'https://guarida-back.onrender.com/api' + '/producto-compatibilidades'; // Adjust to backend endpoint

  constructor(private http: HttpClient) { }

  getAll(): Observable<ProductoCompatibilidad[]> {
    return this.http.get<ProductoCompatibilidad[]>(this.apiUrl);
  }

  getById(id: number): Observable<ProductoCompatibilidad> {
    return this.http.get<ProductoCompatibilidad>(`${this.apiUrl}/${id}`);
  }

  create(entity: ProductoCompatibilidad): Observable<ProductoCompatibilidad> {
    return this.http.post<ProductoCompatibilidad>(this.apiUrl, entity);
  }

  update(id: number, entity: ProductoCompatibilidad): Observable<ProductoCompatibilidad> {
    return this.http.put<ProductoCompatibilidad>(`${this.apiUrl}/${id}`, entity);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}

