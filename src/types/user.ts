export type Gender = 'male' | 'female' | 'prefer_not_to_say';

export type ActivityLevel =
  | 'sedentary' // Little or no exercise (desk job)
  | 'lightly_active' // 1-3 days/week
  | 'moderately_active' // 3-5 days/week
  | 'very_active' // 6-7 days/week
  | 'extra_active'; // Hard labor/two-a-day training

export type FitnessObjective =
  | 'weight_loss'
  | 'weight_maintenance'
  | 'muscle_gain'
  | 'general_fitness';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  age: number;
  height_cm: number;
  weight_kg: number;
  gender: Gender;
  activity_level: ActivityLevel;
  fitness_objective: FitnessObjective;
  avatar_url?: string;
  is_onboarded: boolean;
  created_at: string;
  updated_at: string;
}

export interface NutritionGoals {
  id: string;
  user_id: string;
  daily_calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fibre_g: number;
  water_ml: number;
  formula: 'mifflin_st_jeor' | 'custom';
  is_customized: boolean;
  bmr: number;
  tdee: number;
  updated_at: string;
}

export interface WeightRecord {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  weight_kg: number;
  notes?: string;
  created_at: string;
}
