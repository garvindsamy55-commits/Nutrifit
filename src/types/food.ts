export type PreparationState =
  | 'raw'
  | 'cooked'
  | 'boiled'
  | 'fried'
  | 'grilled'
  | 'baked'
  | 'packaged';

export type ServingUnitType = 'weight_g' | 'volume_ml' | 'piece' | 'scoop' | 'slice' | 'cup' | 'tablespoon' | 'bowl';

export type FoodCategory =
  | 'eggs'
  | 'dairy'
  | 'protein_supplements'
  | 'rice_grains'
  | 'oats_cereals'
  | 'pulses_legumes'
  | 'fruits'
  | 'vegetables'
  | 'meat_seafood'
  | 'breads'
  | 'nuts_seeds'
  | 'healthy_snacks';

export interface FoodNutrientProfile {
  // Standard per 100g or 100ml reference
  calories_kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fibre_g: number;
  sugar_g: number;
  sodium_mg?: number;
  potassium_mg?: number;
  calcium_mg?: number;
  iron_mg?: number;
}

export interface ServingConversion {
  unit: ServingUnitType;
  grams_equivalent: number; // e.g. 1 piece egg = 50g, 1 slice bread = 30g, 1 scoop = 33g, 1 cup = 150g
  label: string;
}

export interface FoodItem {
  id: string;
  name: string;
  hindi_name?: string;
  category: FoodCategory;
  preparation_state: PreparationState;
  serving_basis: '100g' | '100ml';
  standard_portion_grams: number;
  default_display_unit: ServingUnitType;
  nutrients_per_reference: FoodNutrientProfile;
  serving_conversions: ServingConversion[];
  image_url: string;
  source_attribution: 'IFCT' | 'USDA' | 'Verified_Brand_Label';
  brand_name?: string;
  barcode?: string;
  tags: string[];
  is_verified: boolean;
  description?: string;
}

export interface UserDefaultFoodQuantity {
  id: string;
  user_id: string;
  food_item_id: string;
  food_item?: FoodItem;
  default_quantity: number;
  default_unit: ServingUnitType;
  preset_name?: string; // e.g. "My Morning Shake", "Pre-workout", "Standard Lunch"
  is_favorite: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
}
