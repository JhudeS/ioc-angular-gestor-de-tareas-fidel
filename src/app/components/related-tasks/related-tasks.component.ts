import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, combineLatest, map, of, switchMap } from 'rxjs';
import { Task, TaskCategory } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

const MAX_RELATED = 5;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  selector: 'app-related-tasks',
  styleUrl: './related-tasks.component.scss',
  template: `
    <section class="related" aria-labelledby="related-title">
      <h3 id="related-title">Altres tasques de {{ category() }}</h3>
      @if (related(); as list) {
        @if (list.length > 0) {
          <ul>
            @for (task of list; track task.id) {
              <li>
                <a [routerLink]="['/tasques', task.id]" [queryParams]="{ tab: 'detall' }">
                  {{ task.title }}
                </a>
                <span class="status">{{ task.status }}</span>
              </li>
            }
          </ul>
        } @else {
          <p>No hi ha altres tasques d'aquesta categoria.</p>
        }
      } @else {
        <p role="status">Carregant…</p>
      }
    </section>
  `,
})
export class RelatedTasks {
  private readonly taskService = inject(TaskService);

  public readonly category = input.required<TaskCategory>();
  public readonly excludeId = input.required<string>();

  public readonly related = toSignal(
    combineLatest([toObservable(this.category), toObservable(this.excludeId)]).pipe(
      switchMap(([category, excludeId]) =>
        this.taskService.getTasks({ text: '', category }).pipe(
          map((tasks: Task[]) => tasks.filter((task) => task.id !== excludeId).slice(0, MAX_RELATED)),
          catchError(() => of([] as Task[])),
        ),
      ),
    ),
    { initialValue: null },
  );
}
