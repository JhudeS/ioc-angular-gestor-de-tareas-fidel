import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { safeReturnUrl } from '../../core/auth/auth.guard';
import { AuthService, DEMO_CREDENTIALS } from '../../core/auth/auth.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  selector: 'app-login-page',
  styleUrl: './login-page.component.scss',
  templateUrl: './login-page.component.html',
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  public readonly demo = DEMO_CREDENTIALS;
  public readonly returnUrl = safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'));
  public readonly hasReturnUrl = this.route.snapshot.queryParamMap.has('returnUrl');
  public readonly errorMessage = signal<string | null>(null);
  public readonly user = this.auth.user;

  public readonly form = new FormGroup({
    username: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  public submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set("Introdueix l'usuari i la contrasenya.");
      return;
    }

    const { username, password } = this.form.getRawValue();
    if (!this.auth.login(username, password)) {
      this.errorMessage.set('Usuari o contrasenya incorrectes. Torna-ho a provar.');
      this.form.controls.password.reset();
      return;
    }

    this.errorMessage.set(null);
    this.router.navigateByUrl(this.returnUrl);
  }

  public logout(): void {
    this.auth.logout();
  }
}
