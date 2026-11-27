import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../../core/services/productos/producto.service';
import { CrudTableComponent } from '../../../shared/components/crud-table/crud-table.component';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { Producto } from '../../../core/class/models/producto';
import { Categoria } from '../../../core/class/models/categoria';
import { MarcaRepuesto } from '../../../core/class/models/marca-repuesto';
import { Proveedor } from '../../../core/class/models/proveedor';
import { CategoriaService } from '../../../core/services/categorias/categoria.service';
import { MarcaRepuestoService } from '../../../core/services/marcas-repuesto/marca-repuesto.service';
import { ProveedorService } from '../../../core/services/proveedores/proveedor.service';
import { SelectModule } from 'primeng/select';

@Component({ selector: 'app-productos', standalone: true, imports: [CommonModule, FormsModule, CrudTableComponent, ButtonModule, DialogModule, InputTextModule, InputNumberModule, SelectModule], templateUrl: './productos.component.html', styleUrl: './productos.component.css' })
export class ProductosComponent implements OnInit {
  productos: Producto[] = [];
  categorias: Categoria[] = [];
  marcas: MarcaRepuesto[] = [];
  proveedores: Proveedor[] = [];
  error = '';
  mostrarFormulario = false;
  nuevoProducto = this.crearFormulario();
  constructor(private productoService: ProductoService, private categoriaService: CategoriaService,
    private marcaService: MarcaRepuestoService, private proveedorService: ProveedorService) {}
  ngOnInit(): void {
    this.cargarProductos();
    this.categoriaService.getAll().subscribe({ next: items => this.categorias = items, error: () => this.error = 'No se pudieron cargar las categorías.' });
    this.marcaService.getAll().subscribe({ next: items => this.marcas = items, error: () => this.error = 'No se pudieron cargar las marcas de repuesto.' });
    this.proveedorService.getAll().subscribe({ next: items => this.proveedores = items, error: () => this.error = 'No se pudieron cargar los proveedores.' });
  }
  guardarProducto(): void {
    const form = this.nuevoProducto;
    const categoria = this.categorias.find(item => item.idCategoria === form.categoriaId);
    const marcaRepuesto = this.marcas.find(item => item.idMarcaRepuesto === form.marcaId);
    const proveedor = this.proveedores.find(item => item.idProveedor === form.proveedorId);
    if (!form.codigo.trim() || !form.nombre.trim() || !form.descripcion.trim() || !categoria || !marcaRepuesto || form.precioVenta <= 0 || form.stockActual < 0) return;
    const payload: Producto = { codigo: form.codigo, nombre: form.nombre, descripcion: form.descripcion, categoria, marcaRepuesto, proveedor, precioVenta: form.precioVenta, stockActual: form.stockActual, stockReservado: 0, imagenUrl: form.imagenUrl || undefined };
    this.productoService.create(payload).subscribe({
      next: () => { this.mostrarFormulario = false; this.nuevoProducto = this.crearFormulario(); this.error = ''; this.cargarProductos(); },
      error: () => this.error = 'No se pudo guardar el producto. Revisa la categoría, marca y proveedor seleccionados.'
    });
  }
  private cargarProductos(): void { this.productoService.getAll().subscribe({ next: items => this.productos = items, error: () => this.error = 'No se pudieron cargar los productos.' }); }
  private crearFormulario() { return { codigo: this.productoService.siguienteCodigo(), nombre: '', descripcion: '', categoriaId: null as number | null, marcaId: null as number | null, proveedorId: null as number | null, imagenUrl: '', precioVenta: 0, stockActual: 0 }; }
}
