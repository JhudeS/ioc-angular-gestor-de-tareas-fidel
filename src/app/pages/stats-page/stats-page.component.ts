import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Task, TASK_CATEGORIES, TASK_STATUSES } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

type StatsState = { status: 'loading' } | { status: 'ok'; tasks: Task[] } | { status: 'error' };

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  selector: 'app-stats-page',
  styleUrl: './stats-page.component.scss',
  templateUrl: './stats-page.component.html',
})
export class StatsPage {
  private readonly taskService = inject(TaskService);

  public readonly state = toSignal(
    this.taskService.getTasks({ text: '', category: '' }).pipe(
      map((tasks): StatsState => ({ status: 'ok', tasks })),
      catchError(() => of<StatsState>({ status: 'error' })),
    ),
    { initialValue: { status: 'loading' } as StatsState },
  );

  private readonly tasks = computed(() => {
    const state = this.state();
    return state.status === 'ok' ? state.tasks : [];
  });

  public readonly total = computed(() => this.tasks().length);
  public readonly totalHours = computed(() =>
    this.tasks().reduce((sum, task) => sum + task.estimatedHours, 0),
  );
  public readonly featured = computed(() => this.tasks().filter((task) => task.featured).length);

  public readonly byCategory = computed(() =>
    TASK_CATEGORIES.map((category) => this.row(category, (task) => task.category === category)),
  );
  public readonly byStatus = computed(() =>
    TASK_STATUSES.map((status) => this.row(status, (task) => task.status === status)),
  );

  private row(label: string, predicate: (task: Task) => boolean) {
    const count = this.tasks().filter(predicate).length;
    const percent = this.total() ? Math.round((count / this.total()) * 100) : 0;
    return { label, count, percent };
  }
}
