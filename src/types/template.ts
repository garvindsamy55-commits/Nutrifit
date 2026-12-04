import { FoodItem, ServingUnitType } from './food';
import { MealType } from './meal';

export interface MealTemplateItem {
  id: string;
  food_item_id: string;
  food_item?: FoodItem;
  quantity: number;
  unit: ServingUnitType;
  order: number;
}

export interface MealRoutineTemplate {
  id: string;
  user_id: string;
  name: string; // e.g. "My Standard Breakfast", "Bulking Lunch", "Post-Workout Refuel"
  meal_type: MealType;
  description?: string;
  is_favorite: boolean;
  applicable_days?: number[]; // 0 = Sun, 1 = Mon, ...
  items: MealTemplateItem[];
  created_at: string;
  updated_at: string;
}
