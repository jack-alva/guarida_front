import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Proveedor } from '../../class/models/proveedor';

@Injectable({ providedIn: 'root' })
export class ProveedorService {
  private readonly apiUrl = 'https://guarida-back.onrender.com/api/proveedores';
  constructor(private http: HttpClient) {}
  getAll(): Observable<Proveedor[]> { return this.http.get<Proveedor[]>(this.apiUrl); }
  create(proveedor: Proveedor): Observable<Proveedor> { return this.http.post<Proveedor>(this.apiUrl, proveedor); }
  update(id: number, proveedor: Proveedor): Observable<Proveedor> { return this.http.put<Proveedor>(`${this.apiUrl}/${id}`, proveedor); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}

