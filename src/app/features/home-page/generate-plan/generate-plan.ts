import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { MealPlanService } from '../../../core/services/meals.service';
import { MealPlanResponse } from '../../../core/models/meals-plan.model';
import { TokenService } from '../../../core/services/token.service';

@Component({
  selector: 'app-generate-plan',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './generate-plan.html',
  styleUrl: './generate-plan.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneratePlanComponent {
  #mealService = inject(MealPlanService);
  #tokenService = inject(TokenService);
  planGenerated = output<MealPlanResponse>();
  loading = signal(false);
  errorMessage = signal('');

  generatePlan() {
    const userId = this.#tokenService.getUserId();
    if (userId === null) return;
    this.loading.set(true);
    this.errorMessage.set('');

    this.#mealService.generateMealPlan(userId).subscribe({
      next: (response) => {
        this.loading.set(false)
        this.planGenerated.emit(response);
      },

      error: (err) => {
        this.loading.set(false);
        
        if (err.error?.message) {
          this.errorMessage.set(err.error.message);
        } else {
          this.errorMessage.set('Something went wrong while generating your meal plan.');
        }
      },
    });
  }
}
