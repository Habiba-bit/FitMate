export interface HealthProfile {
  fullName:string;
  email:string;
  age: number;
  gender: string;
  height: number;
  weight: number;
  activityLevel: string;
  goal: string;
  allergies: string[];
  medicalConditions: string[];
}

export interface LookupOption {
  value: string;
  label: string;
  optimizerValue?: string;
}

export interface MedicalConditionOption {
  value: string;
  label: string;
  inputType?: string;
  optimizerValue?: string | null;
  options?: LookupOption[];
}

export interface ProfileOptions {
  activityLevels: LookupOption[];
  goals: LookupOption[];
  allergies: LookupOption[];
  medicalConditions: MedicalConditionOption[];
}

export interface UpdateUserProfileRequest {
  fullName: string;
  email:string;
  age: number;
  height: number;
  weight: number;
  gender: Gender;
  activityLevel: ActivityLevel;
  goal: Goal;
  allergies: string[];
  medicalConditions: string[];
}

export interface UserResponse {
  id: number;
  fullName: string;
  email: string;
  age: number;
  height: number;
  weight: number;
  gender: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  allergies: string[];
  medicalConditions: string[];
}
export type Gender = 'male' | 'female';
export type Goal = 'loseWeight' | 'maintainWeight' | 'gainMuscle';
export type ActivityLevel =
  | 'sedentary'
  | 'lightlyActive'
  | 'moderatelyActive'
  | 'veryActive'
  | 'extraActive';

export interface MonthlyWeightStatus {
  shouldUpdateMonthlyWeight: boolean;
  lastOfficialWeightDate: string;
  nextEligibleDate: string;
  daysUntilNextUpdate: number;
  currentWeightKg: number;
  message: string;
}