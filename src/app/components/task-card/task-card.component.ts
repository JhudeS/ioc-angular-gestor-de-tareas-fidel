import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Task } from '../../models/task.model';
import { TaskBadge } from '../task-badge/task-badge.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, TaskBadge],
  selector: 'app-task-card',
  styleUrl: './task-card.component.scss',
  templateUrl: './task-card.component.html',
})
export class TaskCard {
  public readonly task = input.required<Task>();
  public readonly selected = input(false);
  public readonly taskSelected = output<Task>();
}
