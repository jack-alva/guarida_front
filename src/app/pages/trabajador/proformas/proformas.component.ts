import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProformaService } from '../../../core/services/proformas/proforma.service';
import { Proforma } from '../../../core/class/models/proforma';
import { CrudTableComponent } from '../../../shared/components/crud-table/crud-table.component';

@Component({
  selector: 'app-proformas',
  standalone: true,
  imports: [
    CommonModule,
    CrudTableComponent
  ],
  templateUrl: './proformas.component.html',
  styleUrl: './proformas.component.css'
})
export class ProformasComponent {

  proformas: Proforma[] = [];

  constructor(
    private proformaService: ProformaService
  ) {

    this.proformaService.obtenerTodas().subscribe({ next: proformas => this.proformas = proformas });

  }
}
