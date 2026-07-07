import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';

import { AuthService } from '../../../core/services/auth.service';
import { DropDownOptions } from '../../../shared/interfaces/health-info.interface';
import { RegisterPayload } from '../../../shared/interfaces/register.interface';

const genderMap: Record<string, number> = {
  male: 1,
  female: 2,
};

const goalMap: Record<string, number> = {
  loseWeight: 1,
  maintainWeight: 2,
  gainMuscle: 3,
};

const activityMap: Record<string, number> = {
  sedentary: 1,
  lightlyActive: 2,
  moderatelyActive: 3,
  veryActive: 4,
  extraActive: 5,
};

@Component({
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NgSelectModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent implements OnInit {

  #fb = inject(FormBuilder);
  #auth = inject(AuthService);
  #router = inject(Router);

  registerForm!: FormGroup;
  showPassword = false;
  errorMessage = '';

  loading = false;
  loadingOptions = true;

  goals: DropDownOptions[] = [];
  activityLevels: DropDownOptions[] = [];
  genders: DropDownOptions[] = [];
  medicalConditions: DropDownOptions[] = [];
  allergies: DropDownOptions[] = [];


  ngOnInit(): void { //BUILD FORM
    this.registerForm = this.#fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      age: ['', Validators.required],
      height: ['', Validators.required],
      weight: ['', Validators.required],
      gender: ['', Validators.required],
      activityLevel: ['', Validators.required],
      goal: ['', Validators.required],
      medicalConditions: [[]],
      allergies: [[]],
    });

    this.loadProfileOptions();
  }

  loadProfileOptions(): void {
    this.loadingOptions = true;

    this.#auth.getProfileOptions().subscribe({
      next: (res) => {
        this.goals = res.goals;
        this.activityLevels = res.activityLevels;
        this.genders = res.genders;
        this.medicalConditions = res.medicalConditions;
        this.allergies = res.allergies;

        this.loadingOptions = false;
      },

      error: () => {
        this.loadingOptions = false;
      },
    });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  register(): void {
    this.errorMessage = '';
    this.registerForm.markAllAsTouched();

    if (this.registerForm.invalid) {
      return;
    }

    this.loading = true;

    const form = this.registerForm.value;
    //fill form
    const payload: RegisterPayload = {
      fullName: form.fullName,
      email: form.email,
      password: form.password,

      age: Number(form.age),
      height: Number(form.height),
      weight: Number(form.weight),

      gender: genderMap[form.gender],
      activityLevel: activityMap[form.activityLevel],
      goal: goalMap[form.goal],

      allergies: form.allergies,
      medicalConditions: form.medicalConditions,
    };

    this.#auth.register(payload).subscribe({
      next: (res) => {
        this.loading = false;
        this.#router.navigate(['/login']);
      },

      error: (err) => {
        this.loading = false;
        this.errorMessage =
          err.error?.message || err.error?.title || 'Registration failed. Please try again.';
      },
    });
  }
}