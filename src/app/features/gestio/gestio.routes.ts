import { Routes } from '@angular/router';
import { NovaTascaPage } from './nova-tasca-page/nova-tasca-page.component';

export const GESTIO_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'nova' },
  {
    path: 'nova',
    component: NovaTascaPage,
    title: 'Nova tasca · Gestor de Tasques',
    data: { breadcrumb: 'Nova tasca' },
  },
];
