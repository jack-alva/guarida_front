import { Producto } from '../../core/class/models/producto';

export interface DatoFicha {
  etiqueta: string;
  valor: string;
}

/** Ficha técnica de un repuesto, guardada como JSON en producto.especificaciones. */
export interface FichaTecnica {
  /** Número de parte del fabricante, p. ej. "0 451 103 276". */
  numeroParte?: string;
  /** 1 a 3 datos clave que se muestran en la tarjeta del catálogo. */
  destacadas: string[];
  /** Tabla completa de la ficha. */
  ficha: DatoFicha[];
  /** Códigos originales (OE) equivalentes. */
  equivalencias?: string;
  /** "Por unidad", "Juego para un eje"... */
  unidadVenta?: string;
  /** Aviso para confirmar el montaje. */
  nota?: string;
}

const VACIA: FichaTecnica = { destacadas: [], ficha: [] };

/** Lee la ficha sin romper si el JSON falta o está mal escrito. */
export function leerFicha(producto?: Producto): FichaTecnica {
  if (!producto?.especificaciones) return VACIA;
  try {
    const datos = JSON.parse(producto.especificaciones) as Partial<FichaTecnica>;
    return {
      ...datos,
      destacadas: Array.isArray(datos.destacadas) ? datos.destacadas : [],
      ficha: Array.isArray(datos.ficha) ? datos.ficha.filter(d => d?.etiqueta && d?.valor) : []
    };
  } catch {
    return VACIA;
  }
}
