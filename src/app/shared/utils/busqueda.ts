import { Producto } from '../../core/class/models/producto';
import { leerFicha } from './ficha-tecnica';

/** Minúsculas y sin tildes, para que "bujia" encuentre "Bujía". */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Sin espacios, guiones ni puntos: "0451103276" encuentra "0 451 103 276" y "REP002" encuentra "REP-002". */
function compactar(texto: string): string {
  return normalizar(texto).replace(/[\s\-./]/g, '');
}

/**
 * Busca palabra por palabra en todo lo que un cliente escribiría: nombre, código, marca, categoría,
 * descripción, número de parte, equivalencias OE y autos compatibles. Cada palabra debe aparecer en algún lado.
 */
export function coincideBusqueda(producto: Producto, termino: string, vehiculos: string[] = []): boolean {
  const palabras = normalizar(termino).split(/\s+/).filter(Boolean);
  if (!palabras.length) return true;
  const ficha = leerFicha(producto);
  const texto = [
    producto.nombre, producto.codigo, producto.descripcion, producto.marcaRepuesto?.nombre, producto.categoria?.nombre,
    ficha.numeroParte, ficha.equivalencias, ...ficha.destacadas, ...vehiculos
  ].filter(Boolean).join(' ');
  const normal = normalizar(texto);
  const compacto = compactar(texto);
  // El término completo compactado cubre códigos escritos sin espacios ni guiones ("0451103276", "90915yzzj2").
  if (compacto.includes(compactar(termino))) return true;
  return palabras.every(palabra => normal.includes(palabra) || compacto.includes(compactar(palabra)));
}
