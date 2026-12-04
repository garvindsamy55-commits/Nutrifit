import { FoodItem, ServingUnitType } from './food';
import { CalculatedNutrients } from './nutrition';

export type MealType = 'breakfast' | 'lunch' | 'snacks' | 'dinner';

export interface FoodLogEntry {
  id: string;
  user_id: string;
  food_item_id: string;
  food_item: FoodItem;
  meal_type: MealType;
  log_date: string; // YYYY-MM-DD
  quantity: number;
  unit: ServingUnitType;
  grams_equivalent: number;
  nutrients: CalculatedNutrients;
  logged_at: string;
  source: 'manual' | 'default_food' | 'meal_routine' | 'ai_vision' | 'barcode';
  notes?: string;
}

export interface MealGroup {
  meal_type: MealType;
  title: string;
  icon: string;
  items: FoodLogEntry[];
  total_calories: number;
  total_protein_g: number;
  total_carbs_g: number;
  total_fat_g: number;
  total_fibre_g: number;
}

export interface WaterLogEntry {
  id: string;
  user_id: string;
  log_date: string; // YYYY-MM-DD
  amount_ml: number;
  logged_at: string;
}
