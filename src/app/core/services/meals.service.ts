import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  MealAdherencePayload,
  MealAdherenceResponse,
  MealPlanResponse,
  MealPlanTodayResponse,
} from '../models/meals-plan.model';
@Injectable({
  providedIn: 'root',
})
export class MealPlanService {
  api = 'https://localhost:7178/api/users';
  #http = inject(HttpClient);

  generateMealPlan(userId: number): Observable<MealPlanResponse> {
    return this.#http.post<MealPlanResponse>(`${this.api}/${userId}/meal-plans/generate`, {});
  }

  getMeals(userId: number): Observable<MealPlanResponse[]> {
    return this.#http.get<MealPlanResponse[]>(`${this.api}/${userId}/meal-plans`);
  }

  markMealEaten(userId: number, payload: MealAdherencePayload): Observable<MealAdherenceResponse> {
    return this.#http.post<MealAdherenceResponse>(
      `${this.api}/${userId}/daily-logs/meal-adherence/meals`,
      payload,
    );
  }

  getMealsToday(userId: number): Observable<MealPlanTodayResponse> { //for meal's details
    return this.#http.get<MealPlanTodayResponse>(`${this.api}/${userId}/meal-plans/today`);
  }
}
