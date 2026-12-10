import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { authGuard, safeReturnUrl } from './auth.guard';
import { AUTH_STORAGE_KEY, AuthService, DEMO_CREDENTIALS } from './auth.service';

describe('AuthService', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('rejects wrong credentials and keeps the user logged out', () => {
    const auth = TestBed.inject(AuthService);
    expect(auth.login('admin', 'dolenta')).toBe(false);
    expect(auth.isAuthenticated()).toBe(false);
  });

  it('logs in with the demo credentials, persists the session and logs out', () => {
    const auth = TestBed.inject(AuthService);
    expect(auth.login(DEMO_CREDENTIALS.username, DEMO_CREDENTIALS.password)).toBe(true);
    expect(auth.user()?.username).toBe('admin');
    expect(sessionStorage.getItem(AUTH_STORAGE_KEY)).not.toBeNull();

    auth.logout();
    expect(auth.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
  });
});

describe('authGuard', () => {
  const runGuard = (url: string) =>
    TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
    );

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('redirects to /login keeping the requested URL in returnUrl', () => {
    const result = runGuard('/gestio/nova');
    expect(result instanceof UrlTree).toBe(true);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe(
      '/login?returnUrl=%2Fgestio%2Fnova',
    );
  });

  it('allows the navigation when the user is authenticated', () => {
    TestBed.inject(AuthService).login(DEMO_CREDENTIALS.username, DEMO_CREDENTIALS.password);
    expect(runGuard('/gestio/nova')).toBe(true);
  });
});

describe('safeReturnUrl', () => {
  it('only accepts internal routes', () => {
    expect(safeReturnUrl('/gestio/nova')).toBe('/gestio/nova');
    expect(safeReturnUrl('//evil.example')).toBe('/tasques');
    expect(safeReturnUrl('https://evil.example')).toBe('/tasques');
    expect(safeReturnUrl(null)).toBe('/tasques');
  });
});
