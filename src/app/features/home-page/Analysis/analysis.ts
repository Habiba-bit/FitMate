import {
  Component,
  inject,
  OnInit,
  output
} from '@angular/core';
import { MatCard } from "@angular/material/card";
import { MatIcon } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatProgressBar } from "@angular/material/progress-bar";
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormField, MatLabel } from "@angular/material/form-field";
import { WeightHistoryComponent } from "../chart/chart";
import { TokenService } from '../../../core/services/token.service';

@Component({
  selector: 'app-analysis',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCard, MatIcon, MatProgressBar, MatFormField, MatLabel, MatInputModule, WeightHistoryComponent],
  templateUrl: './analysis.html',
  styleUrls: ['./analysis.scss']
})
export class AnalysisComponent implements OnInit {

  workoutCalories = 0;
  workoutGoal = 600;
  water = 0;
  waterGoal = 3;
  sleepHours = 8;
  sleepGoal = 8;

  showForm = false;
  workoutName = '';
  calories = 0;

  readonly workoutAdded = output<number>();
  #tokenService = inject(TokenService)


  ngOnInit(): void {
    this.#loadData();
  }

  toggleForm() {
    this.showForm = !this.showForm;
  }

  saveWorkout() {
    if (!this.workoutName.trim()) return;
    if (this.calories <= 0) return;

    this.workoutCalories += this.calories;
    this.#saveData();

    this.workoutAdded.emit(this.calories);

    this.workoutName = '';
    this.calories = 0;
    this.showForm = false;
  }

  addWorkout() {
    this.workoutCalories += 100;
    this.#saveData();
    this.workoutAdded.emit(100);
  }

  get workoutProgress(): number {
    return Math.min((this.workoutCalories / this.workoutGoal) * 100, 100);
  }

  get workoutStatus(): string {
    if (this.workoutCalories == 0)
      return 'Start moving today 💪';
    if (this.workoutCalories < 300)
      return 'Nice start 👏';
    if (this.workoutCalories < 600)
      return 'Great job 🔥';
    return 'Workout goal achieved 🎉';
  }

  drinkWater() {
    if (this.water < this.waterGoal) {
      this.water += 0.25;
      this.water = Number(this.water.toFixed(2));
      this.#saveData();
    }
  }

  get waterProgress(): number {
    return Math.min((this.water / this.waterGoal) * 100, 100);
  }

  get waterStatus(): string {
    if (this.water < 1)
      return 'Stay hydrated 💧';
    if (this.water < 2.5)
      return 'Keep drinking 🚰';
    if (this.water < 3)
      return 'Almost there 💙';
    return 'Hydration goal achieved 🎉';
  }


  increaseSleep() {
    if (this.sleepHours < 12) {
      this.sleepHours++;
      this.#saveData();
    }
  }

  decreaseSleep() {
    if (this.sleepHours > 0) {
      this.sleepHours--;
      this.#saveData();
    }
  }

  get sleepProgress(): number {
    return Math.min((this.sleepHours / this.sleepGoal) * 100, 100);
  }

  get sleepStatus(): string {
    if (this.sleepHours < 6)
      return 'Too little sleep 😴';
    if (this.sleepHours <= 9)
      return 'Healthy sleep 😊';
    return 'Overslept 🌙';
  }

   #loadData(): void {
    const userId = this.#tokenService.getUserId();
    if (userId === null) return;
 
    this.workoutCalories = Number(localStorage.getItem(this.#getKey('workout', userId))) || 0;
    this.water = Number(localStorage.getItem(this.#getKey('water', userId))) || 0;
    this.sleepHours = Number(localStorage.getItem(this.#getKey('sleep', userId))) || 8;
  }

  #saveData(): void {
    const userId = this.#tokenService.getUserId();
    if (userId === null) return;
 
    localStorage.setItem(this.#getKey('workout', userId), this.workoutCalories.toString());
    localStorage.setItem(this.#getKey('water', userId), this.water.toString());
    localStorage.setItem(this.#getKey('sleep', userId), this.sleepHours.toString());
  }

    #getLocalDateStr(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
 
  #getKey(kind: 'workout' | 'water' | 'sleep', userId: number): string {
    const dateStr = this.#getLocalDateStr(new Date());
    return `${kind}-${userId}-${dateStr}`;
  }
}
 
