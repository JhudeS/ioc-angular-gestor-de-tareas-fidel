import { ScrollingModule } from '@angular/cdk/scrolling';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Task } from '../../models/task.model';
import { TaskCard } from '../task-card/task-card.component';

export const TASK_ROW_HEIGHT = 104;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScrollingModule, TaskCard],
  selector: 'app-task-list',
  styleUrl: './task-list.component.scss',
  templateUrl: './task-list.component.html',
})
export class TaskList {
  public readonly tasks = input.required<Task[]>();
  public readonly selectedTaskId = input<string | null>(null);
  public readonly taskSelected = output<Task>();

  public readonly rowHeight = TASK_ROW_HEIGHT;

  public trackById(_index: number, task: Task): string {
    return task.id;
  }
}
