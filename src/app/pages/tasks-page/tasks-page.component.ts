import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router, RouterLink } from '@angular/router';
import { distinctUntilChanged, map } from 'rxjs';
import { TaskFilters } from '../../components/task-filters/task-filters.component';
import { TaskList } from '../../components/task-list/task-list.component';
import { Task, TASK_CATEGORIES, TaskCategory, TaskFilterCriteria } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

export function criteriaFromParams(params: ParamMap): TaskFilterCriteria {
  const text = (params.get('q') ?? '').trim();
  const cat = params.get('cat') ?? '';
  const category = (TASK_CATEGORIES as readonly string[]).includes(cat) ? (cat as TaskCategory) : '';
  return { text, category };
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TaskFilters, TaskList],
  selector: 'app-tasks-page',
  styleUrl: './tasks-page.component.scss',
  templateUrl: './tasks-page.component.html',
})
export class TasksPage {
  private readonly taskService = inject(TaskService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  public readonly categories = TASK_CATEGORIES;
  public readonly tasks = this.taskService.tasks;
  public readonly loading = this.taskService.loading;
  public readonly error = this.taskService.error;

  private readonly criteria$ = this.route.queryParamMap.pipe(
    map(criteriaFromParams),
    distinctUntilChanged((a, b) => a.text === b.text && a.category === b.category),
  );

  public readonly criteria = toSignal(this.criteria$, { initialValue: null });

  constructor() {
    this.criteria$
      .pipe(takeUntilDestroyed())
      .subscribe((criteria) => this.taskService.search(criteria));
  }

  public onCriteriaChange(criteria: TaskFilterCriteria): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: criteria.text || null, cat: criteria.category || null },
      replaceUrl: true,
    });
  }

  public openTask(task: Task): void {
    this.router.navigate(['/tasques', task.id], { queryParams: { tab: 'detall' } });
  }

  public retry(): void {
    this.taskService.retry();
  }
}
