import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ModeloVehiculo } from '../../class/models/modelo-vehiculo';

@Injectable({
  providedIn: 'root'
})
export class ModeloVehiculoService {
  private apiUrl = 'https://guarida-back.onrender.com/api' + '/modelo-vehiculos'; // Adjust to backend endpoint

  constructor(private http: HttpClient) { }

  getAll(): Observable<ModeloVehiculo[]> {
    return this.http.get<ModeloVehiculo[]>(this.apiUrl);
  }

  getById(id: number): Observable<ModeloVehiculo> {
    return this.http.get<ModeloVehiculo>(`${this.apiUrl}/${id}`);
  }

  create(entity: ModeloVehiculo): Observable<ModeloVehiculo> {
    return this.http.post<ModeloVehiculo>(this.apiUrl, entity);
  }

  update(id: number, entity: ModeloVehiculo): Observable<ModeloVehiculo> {
    return this.http.put<ModeloVehiculo>(`${this.apiUrl}/${id}`, entity);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}

