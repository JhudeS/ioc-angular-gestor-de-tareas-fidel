import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-main-nav',
  styleUrl: './main-nav.component.scss',
  template: `
    <nav class="main-nav" aria-label="Navegació principal">
      <ul>
        <li>
          <a routerLink="/tasques" routerLinkActive="active" ariaCurrentWhenActive="page">Tasques</a>
        </li>
        <li>
          <a routerLink="/estadistiques" routerLinkActive="active" ariaCurrentWhenActive="page">
            Estadístiques
          </a>
        </li>
        <li>
          <a routerLink="/gestio/nova" routerLinkActive="active" ariaCurrentWhenActive="page">
            Nova tasca 🔒
          </a>
        </li>
        <li class="session">
          @if (auth.user(); as user) {
            <span class="user">{{ user.username }}</span>
            <button type="button" (click)="logout()">Sortir</button>
          } @else {
            <a routerLink="/login" routerLinkActive="active" ariaCurrentWhenActive="page">Accés</a>
          }
        </li>
      </ul>
    </nav>
  `,
})
export class MainNav {
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);

  public logout(): void {
    this.auth.logout();
    this.router.navigate(['/tasques']);
  }
}
