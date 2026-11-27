import { Producto } from './producto';
import { ModeloVehiculo } from './modelo-vehiculo';
export interface ProductoCompatibilidad {
  idCompatibilidad?: number;
  producto?: Producto;
  modeloVehiculo?: ModeloVehiculo;
}
