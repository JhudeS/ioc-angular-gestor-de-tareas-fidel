import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { BreadcrumbService } from './breadcrumb.service';

export interface Breadcrumb {
  label: string;
  url: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  selector: 'app-breadcrumbs',
  styleUrl: './breadcrumbs.component.scss',
  template: `
    <nav class="breadcrumbs" aria-label="Fil d'Ariadna">
      <ol>
        <li><a routerLink="/tasques">Inici</a></li>
        @for (crumb of crumbs(); track crumb.url; let last = $last) {
          <li>
            @if (last) {
              <span aria-current="page">{{ crumb.label }}</span>
            } @else {
              <a [routerLink]="crumb.url">{{ crumb.label }}</a>
            }
          </li>
        }
      </ol>
      <p class="current-url">URL actual: <code>{{ url() }}</code></p>
    </nav>
  `,
})
export class Breadcrumbs {
  private readonly router = inject(Router);
  private readonly breadcrumbService = inject(BreadcrumbService);

  public readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => decodeURIComponent(this.router.url)),
    ),
    { initialValue: decodeURIComponent(this.router.url) },
  );

  private readonly staticCrumbs = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => this.build(this.router.routerState.snapshot.root)),
    ),
    { initialValue: [] as Breadcrumb[] },
  );

  public readonly crumbs = computed(() => {
    const labels = this.breadcrumbService.labels();
    return this.staticCrumbs().map((crumb) => ({
      ...crumb,
      label: labels[crumb.url] ?? crumb.label,
    }));
  });

  private build(root: ActivatedRouteSnapshot): Breadcrumb[] {
    const crumbs: Breadcrumb[] = [];
    let url = '';
    let route: ActivatedRouteSnapshot | null = root;

    while (route) {
      const segments = route.url.map((segment) => segment.path).join('/');
      if (segments) {
        url += `/${segments}`;
        const label = route.data['breadcrumb'] as string | undefined;
        if (label) {
          crumbs.push({ label, url });
        }
      }
      route = route.firstChild;
    }
    return crumbs;
  }
}
