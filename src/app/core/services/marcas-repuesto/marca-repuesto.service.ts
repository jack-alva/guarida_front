import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { MarcaRepuesto } from '../../class/models/marca-repuesto';

@Injectable({
  providedIn: 'root'
})
export class MarcaRepuestoService {
  private apiUrl = 'https://guarida-back.onrender.com/api' + '/marca-repuestos'; // Adjust to backend endpoint

  constructor(private http: HttpClient) { }

  getAll(): Observable<MarcaRepuesto[]> {
    return this.http.get<MarcaRepuesto[]>(this.apiUrl);
  }

  getById(id: number): Observable<MarcaRepuesto> {
    return this.http.get<MarcaRepuesto>(`${this.apiUrl}/${id}`);
  }

  create(entity: MarcaRepuesto): Observable<MarcaRepuesto> {
    return this.http.post<MarcaRepuesto>(this.apiUrl, entity);
  }

  update(id: number, entity: MarcaRepuesto): Observable<MarcaRepuesto> {
    return this.http.put<MarcaRepuesto>(`${this.apiUrl}/${id}`, entity);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}

