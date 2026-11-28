import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Rol } from '../../class/models/rol';

@Injectable({ providedIn: 'root' })
export class RolService {
  private readonly apiUrl = 'https://guarida-back.onrender.com/api/roles';
  constructor(private http: HttpClient) {}
  getAll(): Observable<Rol[]> { return this.http.get<Rol[]>(this.apiUrl); }
  getById(id: number): Observable<Rol> { return this.http.get<Rol>(`${this.apiUrl}/${id}`); }
  create(entity: Rol): Observable<Rol> { return this.http.post<Rol>(this.apiUrl, entity); }
  update(id: number, entity: Rol): Observable<Rol> { return this.http.put<Rol>(`${this.apiUrl}/${id}`, entity); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}
