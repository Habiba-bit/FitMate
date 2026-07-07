export interface DropDownOptions {
  value: string;
  label: string;
  optimizerValue: string;
}

export interface ProfileOptions {
  medicalConditions: DropDownOptions[];
  allergies: DropDownOptions[];
  activityLevels: DropDownOptions[];
  goals: DropDownOptions[];
  genders: DropDownOptions[];
}