import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-task-badge',
  styleUrl: './task-badge.component.scss',
  template: `<span class="badge" [class.featured]="featured()" [class.status]="status()">{{ label() }}</span>`,
})
export class TaskBadge {
  public readonly label = input.required<string>();
  public readonly featured = input(false);
  public readonly status = input(false);
}
