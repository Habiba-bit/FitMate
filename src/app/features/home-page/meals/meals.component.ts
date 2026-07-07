import { Component, inject, OnInit, output, signal } from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';

import {
  MealAdherencePayload,
  MealPlan,
  MealPlanResponse,
} from '../../../core/models/meals-plan.model';

import { MealPlanService } from '../../../core/services/meals.service';
import { TokenService } from '../../../core/services/token.service';
import { StatisticsWidgetsComponent } from '../statistics-widgets/statistics-widgets';
import { AnalysisComponent } from '../Analysis/analysis';
import { MealsDetails } from './meals-details/meals-details';
import { GeneratePlanComponent } from '../generate-plan/generate-plan';

@Component({
  selector: 'app-meals-today',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatCheckboxModule,
    MatButtonModule,
    StatisticsWidgetsComponent,
    AnalysisComponent,
    MealsDetails,
    GeneratePlanComponent,
  ],
  templateUrl: './meals.component.html',
  styleUrls: ['./meals.component.scss'],
})
export class MealsTodayComponent implements OnInit {
  #mealService = inject(MealPlanService);
  #tokenService = inject(TokenService);

  mealPlan?: MealPlanResponse; //response from generatePlan Endpoint
  readonly planOfToday = signal<MealPlanResponse | null>(null); //specific plan match day
  readonly meals = signal<MealPlan[]>([]);
  readonly selectedMeal = signal<MealPlan | null>(null);
  readonly loadingMeals = signal(false);

  readonly eatenCalories = signal<number>(0); //when i remark the eaten checkbox
  readonly burnedCalories = signal(0); //from workout when is added

  ngOnInit() {
    this.loadMeals();
    this.#loadBurnedCalories(); //as this isn't came from backend so load previous saved burned calories from localstorage
  }

  onPlanGenerated(plan: MealPlanResponse) {
    this.mealPlan = plan;
    this.refreshMeals(); //when we click on generate button that has finished it shows the meals instant not need to refresh
  }

  loadMeals() {
    const userId = this.#tokenService.getUserId();
    if (userId === null) return;
    this.loadingMeals.set(true);

    this.#mealService.getMeals(userId).subscribe({
      next: (res) => {
        const todayStr = this.#getLocalDateStr(new Date());
        const todayPlan = res.find((p) => p.date.slice(0, 10) === todayStr) ?? null;
        this.planOfToday.set(todayPlan);

        res.forEach((p) => console.log('plan date =', p.date));

        if (!todayPlan) {
          this.meals.set([]);
          return;
        }

        const mapped: MealPlan[] = todayPlan.meals.map((m) => ({
          mealId: m.mealId,
          planId: todayPlan.planId,
          mealType: m.mealType,
          totalCalories: m.totalCalories,
          foodItems: m.foodItems,
          eaten: this.#getMealState(todayPlan.planId, m.mealId),
        }));

        this.meals.set(mapped);

        const eaten = mapped
          .filter((m) => m.eaten)
          .reduce((sum, meal) => sum + meal.totalCalories, 0);

        this.eatenCalories.set(Math.round(eaten));
        this.loadingMeals.set(false);
      },
      error: (err) => console.error(err),
    });
  }

  refreshMeals() {
    this.loadMeals();
  }

  selectMeal(meal: MealPlan) {
    this.selectedMeal.set(meal);
  }

  closeMealDetails() {
    this.selectedMeal.set(null);
  }

  mealImage(type: string | undefined | null): string {
    switch ((type ?? '').toLowerCase()) {
      case 'breakfast':
        return 'assets/images/breakfast.jpg';
      case 'lunch':
        return 'assets/images/lunch.jpg';
      case 'snack':
        return 'assets/images/snack.jpg';
      case 'dinner':
        return 'assets/images/dinner.jpg';
      default:
        return 'assets/images/snack.jpg';
    }
  }

  toggleEaten(meal: MealPlan) {
    const previous = meal.eaten;
    meal.eaten = !meal.eaten;
    this.#saveMealState(meal.planId, meal.mealId, meal.eaten);
    this.meals.update((list) => [...list]);

    const userId = this.#tokenService.getUserId();
    if (userId === null) return;

    const payload: MealAdherencePayload = {
      logDate: new Date().toISOString(),
      mealPlanId: meal.planId,
      meals: [{ mealId: meal.mealId, isEaten: meal.eaten }],
    };

    this.#mealService.markMealEaten(userId, payload).subscribe({
      next: (res) => {
        this.eatenCalories.set(Math.round(res.eatenCalories));
      },
      error: (err) => {
        console.error('Failed to update meal status', err);
        meal.eaten = previous;
        this.#saveMealState(meal.planId, meal.mealId, previous);
        this.meals.update((list) => [...list]);
      },
    });
  }

  #getStorageKey(planId: number, mealId: number): string {
    return `meal-${planId}-${mealId}`;
  }

  #saveMealState(planId: number, mealId: number, eaten: boolean | undefined): void {
    localStorage.setItem(this.#getStorageKey(planId, mealId), JSON.stringify(eaten));
  }

  #getMealState(planId: number, mealId: number): boolean {
    const value = localStorage.getItem(this.#getStorageKey(planId, mealId));
    return value ? JSON.parse(value) : false;
  }

  #getLocalDateStr(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  WorkoutCompleted(calories: number) {
    this.burnedCalories.update((value) => {
      const total = value + calories;
      this.#saveBurnedCalories(total);
      return total;
    });
  }

  #getBurnStorageKey(): string | null {
  const userId = this.#tokenService.getUserId();
  if (userId === null) return null;

  return `burned-${userId}-${this.#getLocalDateStr(new Date())}`;
}


   #saveBurnedCalories(value: number): void {
    const key = this.#getBurnStorageKey();
    if (key === null) return;
 
    localStorage.setItem(key, value.toString());
  }
 
  #loadBurnedCalories(): void {
    const key = this.#getBurnStorageKey();
    if (key === null) return;
 
    const value = localStorage.getItem(key);
    if (value) {
      this.burnedCalories.set(Number(value));
    } else {
      this.burnedCalories.set(0);
    }
  }
}
 
