import { Injectable, computed, signal } from '@angular/core';

export interface AuthUser {
  username: string;
  name: string;
}

export const DEMO_CREDENTIALS = { username: 'admin', password: 'angular22' } as const;

export const AUTH_STORAGE_KEY = 'gestor-tasques.sessio';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly userState = signal<AuthUser | null>(this.restore());

  public readonly user = this.userState.asReadonly();
  public readonly isAuthenticated = computed(() => this.userState() !== null);

  public login(username: string, password: string): boolean {
    const valid =
      username.trim() === DEMO_CREDENTIALS.username && password === DEMO_CREDENTIALS.password;
    if (!valid) {
      return false;
    }

    const user: AuthUser = { username: DEMO_CREDENTIALS.username, name: 'Administrador/a' };
    this.userState.set(user);
    this.persist(user);
    return true;
  }

  public logout(): void {
    this.userState.set(null);
    this.persist(null);
  }

  private restore(): AuthUser | null {
    try {
      const raw = sessionStorage.getItem(AUTH_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  }

  private persist(user: AuthUser | null): void {
    try {
      if (user) {
        sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {}
  }
}
