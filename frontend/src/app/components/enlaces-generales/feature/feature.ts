import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MODO_DEMO, RUTA_ALTA } from '../../../shared/demo';

@Component({
  selector: 'app-feature',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './feature.html',
  styleUrl: './feature.css',
})
export class Feature {
  protected readonly modoDemo = MODO_DEMO;
  protected readonly rutaAlta = RUTA_ALTA;
}
