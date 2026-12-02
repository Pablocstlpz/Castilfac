import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MODO_DEMO, RUTA_ALTA } from '../../../shared/demo';

@Component({
  selector: 'app-planesyprecios',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './planesyprecios.html',
  styleUrl: './planesyprecios.css',
})
export class Planesyprecios {
  protected readonly modoDemo = MODO_DEMO;
  protected readonly rutaAlta = RUTA_ALTA;
}
