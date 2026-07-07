import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
})
export class LoginComponent {
  errorMessage = '';
  loading = false;
  #fb = inject(FormBuilder);
  #auth = inject(AuthService);
  #router = inject(Router);
   #cdr = inject(ChangeDetectorRef);

  loginForm = this.#fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  login() {
    if (this.loginForm.invalid) return;
    this.loading = true;
    this.errorMessage = '';

    this.#auth.login(this.loginForm.value).subscribe({
      next: (res) => {
        this.loading = false;

        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.#router.navigate(['/home']);
      },

      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || err.error?.title || 'Login failed.';

        this.#cdr.detectChanges();
      },
    });
  }
}
