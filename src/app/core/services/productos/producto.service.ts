import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto } from '../../class/models/producto';
import productosIniciales from '../../../data/productos.json';

type ProductoSemilla = { id: number; codigo: string; nombre: string; descripcion: string; categoria: string; marca: string; precio: number; stock: number; imagen: string };

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private readonly apiUrl = 'https://guarida-back.onrender.com/api/productos';
  private readonly storageKey = 'laguarida_productos';
  private productos: Producto[] = (productosIniciales as ProductoSemilla[]).map(item => ({
    idProducto: item.id, codigo: item.codigo, nombre: item.nombre, descripcion: item.descripcion,
    categoria: { nombre: item.categoria }, marcaRepuesto: { nombre: item.marca }, precioVenta: item.precio,
    stockActual: item.stock, stockReservado: 0, imagenUrl: item.imagen
  }));
  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: object) {
    if (!isPlatformBrowser(platformId)) return;
    const saved = localStorage.getItem(this.storageKey);
    if (saved) this.productos = JSON.parse(saved) as Producto[];
  }
  getAll(): Observable<Producto[]> { return this.http.get<Producto[]>(this.apiUrl); }
  create(producto: Producto): Observable<Producto> { return this.http.post<Producto>(this.apiUrl, producto); }
  update(id: number, producto: Producto): Observable<Producto> { return this.http.put<Producto>(`${this.apiUrl}/${id}`, producto); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.apiUrl}/${id}`); }
  obtenerProductos(): Producto[] { return [...this.productos]; }
  agregarProducto(datos: Omit<Producto, 'idProducto'>): Producto {
    const producto = { ...datos, idProducto: Math.max(0, ...this.productos.map(item => item.idProducto ?? 0)) + 1 };
    this.productos = [...this.productos, producto]; this.persistir(); return producto;
  }
  actualizarProducto(producto: Producto): void { this.productos = this.productos.map(item => item.idProducto === producto.idProducto ? { ...producto } : item); this.persistir(); }
  eliminarProducto(id: number): void { this.productos = this.productos.filter(producto => producto.idProducto !== id); this.persistir(); }
  siguienteCodigo(): string { return `REP-${String(Math.max(0, ...this.productos.map(p => Number((p.codigo ?? '').replace(/\D/g, '')) || 0)) + 1).padStart(3, '0')}`; }
  obtenerProductoPorId(id: number): Producto | undefined { return this.productos.find(producto => producto.idProducto === id); }
  buscarProductos(texto: string): Producto[] {
    const termino = texto.toLowerCase().trim();
    if (!termino) return this.obtenerProductos();
    return this.productos.filter(p => [p.nombre, p.codigo, p.descripcion, p.marcaRepuesto?.nombre, p.categoria?.nombre].some(value => (value ?? '').toLowerCase().includes(termino)));
  }
  obtenerCategorias(): string[] { return [...new Set(this.productos.map(producto => producto.categoria?.nombre ?? '').filter(Boolean))]; }
  private persistir(): void { if (isPlatformBrowser(this.platformId)) localStorage.setItem(this.storageKey, JSON.stringify(this.productos)); }
}


