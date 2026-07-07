import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './forgot-password-modal.html',
  styleUrls: ['./forgot-password-modal.scss'],
})
export class ForgotPasswordComponent {
  loading = false;
  verificationMessage = '';
  #fb = inject(FormBuilder);
  #auth = inject(AuthService);
  #router = inject(Router);

  forgotForm = this.#fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  sendCode() {
    if (this.forgotForm.invalid) return;

    this.loading = true;
    const request = {
      email: this.forgotForm.get('email')!.value!,
    };

    this.#auth.forgotPassword(request).subscribe({
      next: (response) => {
        this.loading = false;
        alert(`${response.message}\n\nVerification Code: ${response.verificationCode}`);
        this.#router.navigate(['/reset-password'], {
          queryParams: {
            email: this.forgotForm.value.email,
          },
        });
      },

      error: () => {
        this.loading = false;
      },
    });
  }
}
