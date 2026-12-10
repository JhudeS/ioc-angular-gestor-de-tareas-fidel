import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class BreadcrumbService {
  private readonly labelsState = signal<Record<string, string>>({});

  public readonly labels = this.labelsState.asReadonly();

  public setLabel(url: string, label: string): void {
    this.labelsState.update((labels) => ({ ...labels, [url]: label }));
  }
}
