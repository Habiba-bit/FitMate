export interface MealPlanResponse {
  planId: number;
  date: string;
  totalDayCalories: number;
  meals: Meal[];
}

export interface MealAnalysis {
  bmi: number;
  bmiCategory: string;
  tdee: number;
  calTarget: number;
  proteinTarget: number;
  fatTarget: number;
  carbsTarget: number;
  fiberTarget: number;
  netCarbsMaxDay: number;
}

export interface MealIngredient {
  id: number;
  foodName: string;
  grams: number;
  calories: number;
  protein: number;
  fats: number;
  carbs: number;
  fibers: number;
  isEaten: boolean;
}

export interface MealDetail {
  id: number;
  mealType: string;
  totalCalories: number;
  ingredients: MealIngredient[];
}

export interface MealPlanTodayResponse {
  planId: number;
  date: string;
  totalDayCalories: number;
  totalDayProtein: number;
  totalDayCarbs: number;
  totalDayFats: number;
  analysis: MealAnalysis | null;
  meals: MealDetail[];
}
export interface Meal {
  mealId: number;
  mealType: string;
  totalCalories: number;
  foodItems: string[];
}

export interface Ingredient {
  id: number;
  foodName: string;
  grams: number;
  calories: number;
  protein: number;
  fats: number;
  carbs: number;
  fibers: number;
  isEaten: boolean;
}
export interface MealPlan {
  mealId: number;
  planId: number;
  mealType: string;
  totalCalories: number;
  foodItems: string[];
  eaten?: boolean;
}

export interface FoodItem {
 name: string;
 calories: number;
}

export interface MealAdherencePayload {
  logDate: string;
  mealPlanId: number;
  meals: { mealId: number; isEaten: boolean }[];
}

export interface MealAdherenceResponse {
  mealPlanId: number;
  logDate: string;
  plannedCalories: number;
  eatenCalories: number;
  remainingCalories: number;
  calorieDelta: number;
  adherenceScore: number;
  meals: {
    mealId: number;
    mealType: string;
    totalCalories: number;
    isEaten: boolean;
  }[];
}

