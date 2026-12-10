import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { BreadcrumbService } from '../../core/layout/breadcrumbs/breadcrumb.service';
import { TaskBadge } from '../../components/task-badge/task-badge.component';
import { TaskDetail } from '../../components/task-detail/task-detail.component';
import { RelatedTasks } from '../../components/related-tasks/related-tasks.component';
import { Task, TASK_STATUSES } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

export const DETAIL_TABS = [
  { id: 'detall', label: 'Detall' },
  { id: 'planificacio', label: 'Planificació' },
  { id: 'estat', label: 'Estat' },
] as const;

export type DetailTab = (typeof DETAIL_TABS)[number]['id'];

type DetailState =
  | { status: 'loading' }
  | { status: 'ok'; task: Task }
  | { status: 'error'; message: string };

const DAY_MS = 24 * 60 * 60 * 1000;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, RouterLink, TaskBadge, TaskDetail, RelatedTasks],
  selector: 'app-task-detail-page',
  styleUrl: './task-detail-page.component.scss',
  templateUrl: './task-detail-page.component.html',
})
export class TaskDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);
  private readonly breadcrumbs = inject(BreadcrumbService);

  public readonly tabs = DETAIL_TABS;
  public readonly statuses = TASK_STATUSES;

  public readonly id = toSignal(this.route.paramMap.pipe(map((params) => params.get('id') ?? '')), {
    initialValue: '',
  });

  public readonly tab = toSignal(
    this.route.queryParamMap.pipe(map((params) => this.normalizeTab(params.get('tab')))),
    { initialValue: 'detall' as DetailTab },
  );

  public readonly state = toSignal(
    this.route.paramMap.pipe(
      map((params) => params.get('id') ?? ''),
      switchMap((id) =>
        this.taskService.getById(id).pipe(
          map((task): DetailState => ({ status: 'ok', task })),
          catchError((error: unknown) =>
            of<DetailState>({ status: 'error', message: this.taskService.describeError(error) }),
          ),
          startWith<DetailState>({ status: 'loading' }),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as DetailState },
  );

  public readonly task = computed(() => {
    const state = this.state();
    return state.status === 'ok' ? state.task : null;
  });

  public readonly errorMessage = computed(() => {
    const state = this.state();
    return state.status === 'error' ? state.message : '';
  });

  public readonly daysLeft = computed(() => {
    const task = this.task();
    if (!task?.dueDate) {
      return null;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(`${task.dueDate}T00:00:00`);
    return Math.round((due.getTime() - today.getTime()) / DAY_MS);
  });

  public readonly statusIndex = computed(() => {
    const task = this.task();
    return task ? this.statuses.indexOf(task.status) : -1;
  });

  constructor() {
    effect(() => {
      const task = this.task();
      if (task) {
        this.breadcrumbs.setLabel(`/tasques/${task.id}`, task.title);
      }
    });
  }

  public backToList(): void {
    const { text, category } = this.taskService.lastCriteria();
    this.router.navigate(['/tasques'], {
      queryParams: { q: text || null, cat: category || null },
    });
  }

  private normalizeTab(value: string | null): DetailTab {
    return DETAIL_TABS.some((tab) => tab.id === value) ? (value as DetailTab) : 'detall';
  }
}
