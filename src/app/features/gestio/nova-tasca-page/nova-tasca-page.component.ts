import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TaskForm } from '../../../components/task-form/task-form.component';
import { AuthService } from '../../../core/auth/auth.service';
import { Task, TASK_CATEGORIES } from '../../../models/task.model';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TaskForm],
  selector: 'app-nova-tasca-page',
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-width: 640px;
    }
    p {
      margin: 0;
      color: #52606d;
    }
  `,
  template: `
    <h2 class="page-title">Gestió · Nova tasca</h2>
    <p>
      Zona protegida. Sessió iniciada com a <strong>{{ auth.user()?.username }}</strong>. En desar
      la tasca s'obrirà el seu detall.
    </p>
    <app-task-form [categories]="categories" (taskCreated)="openCreated($event)" />
  `,
})
export class NovaTascaPage {
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);

  public readonly categories = TASK_CATEGORIES;

  public openCreated(task: Task): void {
    this.router.navigate(['/tasques', task.id], { queryParams: { tab: 'detall' } });
  }
}
