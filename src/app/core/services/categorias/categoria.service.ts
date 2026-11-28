import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Categoria } from '../../class/models/categoria';

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private readonly apiUrl = 'https://guarida-back.onrender.com/api/categorias';
  constructor(private http: HttpClient) {}
  getAll(): Observable<Categoria[]> { return this.http.get<Categoria[]>(this.apiUrl); }
  create(categoria: Categoria): Observable<Categoria> { return this.http.post<Categoria>(this.apiUrl, categoria); }
  update(id: number, categoria: Categoria): Observable<Categoria> { return this.http.put<Categoria>(`${this.apiUrl}/${id}`, categoria); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
}

