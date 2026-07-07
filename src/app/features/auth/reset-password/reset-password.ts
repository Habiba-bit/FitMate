import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule],
  templateUrl: './reset-password.html',
  styleUrls: ['./reset-password.scss'],
})
export class ResetPasswordComponent implements OnInit{
  loading = false;
  #fb = inject(FormBuilder);
  #auth = inject(AuthService);
  #route = inject(ActivatedRoute);
  #router = inject(Router);

  resetForm = this.#fb.group({
    email: ['', [Validators.required, Validators.email]],
    code: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
  });

   ngOnInit(): void {
    const email = this.#route.snapshot.queryParamMap.get('email');
 
    if (email) {
      this.resetForm.patchValue({
        email,
      });
    }
  }

  resetPassword() {
    if (this.resetForm.invalid) return;

    this.loading = true;
    const request = {
      email: this.resetForm.get('email')!.value!,
      code: this.resetForm.get('code')!.value!,
      newPassword: this.resetForm.get('newPassword')!.value!,
    };

    this.#auth.resetPassword(request).subscribe({
      next: () => {
        this.loading = false;
        alert('Password reset successfully.');
        this.#router.navigate(['/login']);
      },

      error: () => {
        this.loading = false;
      },
    });
  }
}
