import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Task } from '../../models/task.model';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  selector: 'app-task-detail',
  styleUrl: './task-detail.component.scss',
  templateUrl: './task-detail.component.html',
})
export class TaskDetail {
  public readonly task = input.required<Task>();
}
