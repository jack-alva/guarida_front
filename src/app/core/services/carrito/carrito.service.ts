import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { Producto } from '../../class/models/producto';
import { CarritoItem } from '../../class/models/carrito-item';

@Injectable({ providedIn: 'root' })
export class CarritoService {
  /** El carrito se guarda en el navegador para no perderlo al recargar ni al pasar por el login. */
  private readonly storageKey = 'laguarida_carrito';
  private readonly esNavegador = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly itemsSubject = new BehaviorSubject<CarritoItem[]>(this.leerGuardado());
  readonly items$ = this.itemsSubject.asObservable();

  constructor() {
    if (this.esNavegador) this.items$.subscribe(items => localStorage.setItem(this.storageKey, JSON.stringify(items)));
  }

  /** Suma una unidad respetando el stock disponible; devuelve false si no quedaban unidades. */
  agregar(producto: Producto): boolean {
    const disponibles = Math.max(0, (producto.stockActual ?? 0) - (producto.stockReservado ?? 0));
    const items = this.itemsSubject.value.map(item => ({ ...item }));
    const existing = items.find(item => item.producto.idProducto === producto.idProducto);
    if (existing) {
      if (existing.cantidad >= disponibles) return false;
      existing.cantidad++;
      existing.subtotal = existing.cantidad * (producto.precioVenta ?? 0);
    } else {
      if (disponibles <= 0) return false;
      items.push({ producto, cantidad: 1, subtotal: producto.precioVenta ?? 0 });
    }
    this.itemsSubject.next(items);
    return true;
  }

  disminuir(productoId: number): void {
    const item = this.itemsSubject.value.find(entry => entry.producto.idProducto === productoId);
    if (!item) return;
    if (item.cantidad === 1) { this.eliminar(productoId); return; }
    const items = this.itemsSubject.value.map(entry => entry.producto.idProducto === productoId
      ? { ...entry, cantidad: entry.cantidad - 1, subtotal: (entry.cantidad - 1) * (entry.producto.precioVenta ?? 0) }
      : entry);
    this.itemsSubject.next(items);
  }

  eliminar(productoId: number): void {
    this.itemsSubject.next(this.itemsSubject.value.filter(item => item.producto.idProducto !== productoId));
  }
  obtenerItems(): CarritoItem[] { return this.itemsSubject.value; }
  obtenerCantidad(): number { return this.itemsSubject.value.reduce((total, item) => total + item.cantidad, 0); }
  obtenerTotal(): number { return this.itemsSubject.value.reduce((total, item) => total + item.subtotal, 0); }
  limpiar(): void { this.itemsSubject.next([]); }
  estaVacio(): boolean { return this.itemsSubject.value.length === 0; }

  private leerGuardado(): CarritoItem[] {
    if (!this.esNavegador) return [];
    try {
      const guardado = localStorage.getItem(this.storageKey);
      return guardado ? JSON.parse(guardado) as CarritoItem[] : [];
    } catch {
      return [];
    }
  }
}

