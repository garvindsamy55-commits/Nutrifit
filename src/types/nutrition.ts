import { FoodNutrientProfile, ServingUnitType } from './food';

export interface NutritionCalculationInput {
  nutrients_per_reference: FoodNutrientProfile;
  reference_basis: '100g' | '100ml';
  consumed_quantity: number;
  consumed_unit: ServingUnitType;
  grams_per_unit?: number; // e.g. 1 piece = 50g
}

export interface CalculatedNutrients {
  weight_or_volume: number;
  unit: ServingUnitType;
  grams_equivalent: number;
  calories_kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fibre_g: number;
  sugar_g: number;
  sodium_mg: number;
  potassium_mg: number;
  calcium_mg: number;
  iron_mg: number;
}

export interface DailyNutritionSummary {
  consumed_calories: number;
  target_calories: number;
  remaining_calories: number;
  consumed_protein_g: number;
  target_protein_g: number;
  consumed_carbs_g: number;
  target_carbs_g: number;
  consumed_fat_g: number;
  target_fat_g: number;
  consumed_fibre_g: number;
  target_fibre_g: number;
  consumed_water_ml: number;
  target_water_ml: number;
}
