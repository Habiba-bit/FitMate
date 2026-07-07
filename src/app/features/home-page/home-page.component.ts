import { Component , ViewChild } from '@angular/core';
import { MealsTodayComponent } from "./meals/meals.component";
import { MealPlanResponse } from '../../core/models/meals-plan.model';
import { SidebarComponent } from "../../shared/components/side-bar/side-bar";

@Component({
  selector: 'app-home-page',
  imports: [MealsTodayComponent, SidebarComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
})
export class HomePage {

@ViewChild(MealsTodayComponent)
mealsTodayComponent!: MealsTodayComponent;

}
