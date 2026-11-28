import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { MarcaVehiculo } from '../../class/models/marca-vehiculo';

@Injectable({
  providedIn: 'root'
})
export class MarcaVehiculoService {
  private apiUrl = 'https://guarida-back.onrender.com/api' + '/marca-vehiculos'; // Adjust to backend endpoint

  constructor(private http: HttpClient) { }

  getAll(): Observable<MarcaVehiculo[]> {
    return this.http.get<MarcaVehiculo[]>(this.apiUrl);
  }

  getById(id: number): Observable<MarcaVehiculo> {
    return this.http.get<MarcaVehiculo>(`${this.apiUrl}/${id}`);
  }

  create(entity: MarcaVehiculo): Observable<MarcaVehiculo> {
    return this.http.post<MarcaVehiculo>(this.apiUrl, entity);
  }

  update(id: number, entity: MarcaVehiculo): Observable<MarcaVehiculo> {
    return this.http.put<MarcaVehiculo>(`${this.apiUrl}/${id}`, entity);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}

