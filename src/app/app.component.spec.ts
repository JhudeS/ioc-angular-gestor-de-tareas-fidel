import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app.component';
import { routes } from './app.routes';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('App (shell)', () => {
  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('renders the title and the main navigation with four destinations', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Gestor de Tasques');

    const links = [...compiled.querySelectorAll('app-main-nav a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/tasques', '/estadistiques', '/gestio/nova', '/login']);
  });

  it('redirects unknown URLs to /tasques (wildcard route)', async () => {
    const router = TestBed.inject(Router);
    TestBed.createComponent(App);
    await router.navigateByUrl('/ruta-que-no-existeix');
    expect(router.url).toBe('/tasques');
  });

  it('redirects /gestio/nova to /login with returnUrl when there is no session', async () => {
    const router = TestBed.inject(Router);
    TestBed.createComponent(App);
    await router.navigateByUrl('/gestio/nova');
    expect(router.url).toBe('/login?returnUrl=%2Fgestio%2Fnova');
  });
});
