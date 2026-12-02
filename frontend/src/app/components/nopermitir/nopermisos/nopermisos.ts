import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { MODO_DEMO } from '../../../shared/demo';

@Component({
  selector: 'app-nopermisos',
  imports: [TranslatePipe],
  templateUrl: './nopermisos.html',
  styleUrl: './nopermisos.css',
})
export class Nopermisos {
  protected readonly modoDemo = MODO_DEMO;
}
