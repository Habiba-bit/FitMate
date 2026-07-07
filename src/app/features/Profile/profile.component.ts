import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { ProfileService } from '../../core/services/profile.service';
import {
  HealthProfile,
  LookupOption,
  MedicalConditionOption,
  UpdateUserProfileRequest,
} from '../../core/models/profile.model';
import { SidebarComponent } from '../../shared/components/side-bar/side-bar';
import { TokenService } from '../../core/services/token.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    SidebarComponent,
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  #tokenService = inject(TokenService);
  #fb = inject(FormBuilder);
  #profileService = inject(ProfileService);
  #cdRef = inject(ChangeDetectorRef);

  profileForm!: FormGroup;
  isEditMode = false;

  isLoading = true;
  isSaving = false;

  activityLevels: LookupOption[] = [];
  goals: LookupOption[] = [];
  allergies: LookupOption[] = [];
  medicalConditions: MedicalConditionOption[] = [];

  profile!: HealthProfile;
  shouldUpdateMonthlyWeight = false;
  monthlyWeightMessage = '';


  ngOnInit(): void {
    this.buildForm();
    this.loadData();
  }

  buildForm(): void {
    this.profileForm = this.#fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      age: ['', [Validators.required, Validators.min(1)]],
      height: ['', [Validators.required, Validators.min(1)]],
      weight: ['', [Validators.required, Validators.min(1)]],
      gender: [''],
      activityLevel: ['', Validators.required],
      goal: ['', Validators.required],
      allergies: [[]],
      medicalConditions: [[]],
    });
    this.profileForm.disable();
  }

  fillForm(): void {
    this.profileForm.patchValue({
      fullName: this.profile.fullName,
      email: this.profile.email,
      age: this.profile.age,
      height: this.profile.height,
      weight: this.profile.weight,
      gender: this.profile.gender,
      activityLevel: this.profile.activityLevel,
      goal: this.profile.goal,
      allergies: this.profile.allergies,
      medicalConditions: this.profile.medicalConditions,
    });
  }

  loadData(): void {
    const userId = this.#tokenService.getUserId();
    if (userId === null) return;

    this.isLoading = true;

    this.#profileService.loadPage(userId).subscribe({
      next: (response) => {
        //profile  data
        this.profile = response.profile;
        //drop downs data
        this.activityLevels = response.options.activityLevels;
        this.goals = response.options.goals;
        this.allergies = response.options.allergies;
        this.medicalConditions = response.options.medicalConditions;

        this.fillForm();

        this.#profileService.getMonthlyWeightStatus(userId).subscribe({
          next: (status) => {
            this.shouldUpdateMonthlyWeight = status.shouldUpdateMonthlyWeight;
            this.monthlyWeightMessage = status.message;
            alert(status.message)
 
          },
          error: (err) => console.error(err),
        });

        this.#cdRef.detectChanges();
        this.isLoading = false;
      },

      error: (err) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  editProfile(): void {
    this.isEditMode = true;
    this.profileForm.enable();
  }

  cancelEdit(): void {
    this.isEditMode = false;
    this.fillForm();
    this.profileForm.disable();
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    const userId = this.#tokenService.getUserId();
    if (userId === null) return;

    this.isSaving = true;
    const formValue = this.profileForm.getRawValue();
    const requestBody: UpdateUserProfileRequest = {
      fullName: formValue.fullName,
      email: formValue.email,
      age: Number(formValue.age),
      height: Number(formValue.height),
      weight: Number(formValue.weight),
      gender: formValue.gender,
      activityLevel: formValue.activityLevel,
      goal: formValue.goal,
      allergies: formValue.allergies ?? [],
      medicalConditions: formValue.medicalConditions ?? [],
    };
    //decide  which endpoint to call
    const request$ = this.shouldUpdateMonthlyWeight
      ? this.#profileService.submitMonthlyWeight(userId, requestBody.weight)
      : this.#profileService.updateUser(userId, requestBody);

    request$.subscribe({
      next: () => {
        this.isSaving = false;
        this.isEditMode = false;
        this.profileForm.disable();

        // Reload profile and status
        this.loadData();
      },
      error: (error) => {
        this.isSaving = false;
        console.error(error);
      },
    });
  }
  //convert string =>values
  getActivityValue(activity: string): string {
    const option = this.activityLevels.find(
      (x) => x.optimizerValue === activity || x.value === activity,
    );
    return option?.value ?? '';
  }

  getGoalValue(goal: string): string {
    const option = this.goals.find((x) => x.optimizerValue === goal || x.value === goal);
    return option?.value ?? '';
  }

  //convert string = > enum
  getGenderValue(gender: string): number {
    if (typeof gender === 'number') {
      return gender;
    }

    if (typeof gender === 'string') {
      switch (gender.toLowerCase()) {
        case 'male':
          return 1;
        case 'female':
          return 2;
      }
    }

    return 0;
  }

  trackByValue(index: number, item: any): any {
    return item.value ?? item;
  }

  isFieldInvalid(field: string): boolean {
    const control = this.profileForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getErrorMessage(field: string): string {
    const control = this.profileForm.get(field);

    if (!control) {
      return '';
    }

    if (control.hasError('required')) {
      return 'This field is required';
    }

    if (control.hasError('min')) {
      return 'Value must be greater than zero';
    }

    return '';
  }
}
