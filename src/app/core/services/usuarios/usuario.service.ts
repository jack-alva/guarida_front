import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UsuarioRequest } from '../../class/dto/api-requests';
import { UsuarioResponse } from '../../class/dto/api-responses';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly apiUrl = 'https://guarida-back.onrender.com/api/usuarios';
  constructor(private http: HttpClient) {}
  getAll(): Observable<UsuarioResponse[]> { return this.http.get<UsuarioResponse[]>(this.apiUrl); }
  getById(id: number): Observable<UsuarioResponse> { return this.http.get<UsuarioResponse>(`${this.apiUrl}/${id}`); }
  create(entity: UsuarioRequest): Observable<UsuarioResponse> { return this.http.post<UsuarioResponse>(this.apiUrl, entity); }
  update(id: number, entity: UsuarioRequest): Observable<UsuarioResponse> { return this.http.put<UsuarioResponse>(`${this.apiUrl}/${id}`, entity); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}
