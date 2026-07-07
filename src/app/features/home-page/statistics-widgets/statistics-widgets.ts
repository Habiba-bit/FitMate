import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MealPlanResponse } from '../../../core/models/meals-plan.model';

@Component({
  selector: 'app-statistics-widgets',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  templateUrl: './statistics-widgets.html',
  styleUrls: ['./statistics-widgets.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatisticsWidgetsComponent {
  readonly todayPlan = input<MealPlanResponse | null>(null); //as to get goal or total cal for today from it
  readonly eatenCalories = input<number>(0);
  readonly burnedCalories = input<number>(0);

  readonly plannedCalories = computed(() =>
    this.todayPlan() ? Math.round(this.todayPlan()!.totalDayCalories) : 0,
  );

  readonly remainingCalories = computed(
    () => this.plannedCalories() - this.eatenCalories() + this.burnedCalories(),
  );
}
