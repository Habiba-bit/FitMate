import { Component, effect, inject, input, output, signal } from '@angular/core';
import {
  MealDetail,
  MealPlan,
  MealPlanTodayResponse,
} from '../../../../core/models/meals-plan.model';
import { TokenService } from '../../../../core/services/token.service';
import { MealPlanService } from '../../../../core/services/meals.service';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-meals-details',
  imports: [MatIcon],
  templateUrl: './meals-details.html',
  styleUrl: './meals-details.scss',
})
export class MealsDetails {

   #mealService = inject(MealPlanService);
   #tokenService = inject(TokenService);

  readonly meal = input<MealPlan | null>(null);
  readonly closed = output<void>();

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly mealDetail = signal<MealDetail | null>(null);

  constructor() {
    effect(() => {
      const selected = this.meal();
      if (selected) {
        this.#loadDetail(selected.mealId);
      } else {
        this.mealDetail.set(null);
      }
    });
  }

   #loadDetail(mealId: number) {
    const userId = this.#tokenService.getUserId();
    if (userId === null) return;

    this.loading.set(true);
    this.error.set(null);

    this.#mealService.getMealsToday(userId).subscribe({
      next: (res: MealPlanTodayResponse) => {
        this.mealDetail.set(res.meals.find((m) => m.id === mealId) ?? null);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load meal details', err);
        this.error.set('Could not load meal details.');
        this.loading.set(false);
      },
    });
  }

  close() {
    this.closed.emit();
  }
}
