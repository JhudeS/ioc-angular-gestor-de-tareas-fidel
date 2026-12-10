import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { LoginPage } from './pages/login-page/login-page.component';
import { TaskDetailPage } from './pages/task-detail-page/task-detail-page.component';
import { TasksPage } from './pages/tasks-page/tasks-page.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tasques' },
  {
    path: 'tasques',
    data: { breadcrumb: 'Tasques' },
    children: [
      { path: '', component: TasksPage, title: 'Tasques · Gestor de Tasques' },
      {
        path: ':id',
        component: TaskDetailPage,
        title: 'Detall de la tasca · Gestor de Tasques',
        data: { breadcrumb: 'Detall' },
      },
    ],
  },
  {
    path: 'login',
    component: LoginPage,
    title: 'Accés · Gestor de Tasques',
    data: { breadcrumb: 'Accés' },
  },
  {
    path: 'gestio',
    canActivate: [authGuard],
    data: { breadcrumb: 'Gestió' },
    loadChildren: () => import('./features/gestio/gestio.routes').then((m) => m.GESTIO_ROUTES),
  },
  {
    path: 'estadistiques',
    title: 'Estadístiques · Gestor de Tasques',
    data: { breadcrumb: 'Estadístiques' },
    loadComponent: () =>
      import('./pages/stats-page/stats-page.component').then((m) => m.StatsPage),
  },
  { path: '**', redirectTo: 'tasques' },
];
