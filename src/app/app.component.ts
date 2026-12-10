import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Breadcrumbs } from './core/layout/breadcrumbs/breadcrumbs.component';
import { MainNav } from './core/layout/main-nav/main-nav.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, MainNav, Breadcrumbs],
  selector: 'app-root',
  styleUrl: './app.component.scss',
  templateUrl: './app.component.html',
})
export class App {
  public readonly appName = 'Gestor de Tasques';
}
