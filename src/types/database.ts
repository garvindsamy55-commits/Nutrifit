export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          created_at: string;
        };
      };
      user_profiles: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          age: number;
          height_cm: number;
          weight_kg: number;
          gender: string;
          activity_level: string;
          fitness_objective: string;
          updated_at: string;
        };
      };
      food_items: {
        Row: {
          id: string;
          name: string;
          hindi_name: string | null;
          category: string;
          preparation_state: string;
          serving_basis: string;
          nutrients: Json;
          serving_conversions: Json;
          source_attribution: string;
          brand_name: string | null;
          barcode: string | null;
          created_at: string;
        };
      };
      user_default_foods: {
        Row: {
          id: string;
          user_id: string;
          food_item_id: string;
          default_quantity: number;
          default_unit: string;
          preset_name: string | null;
          is_favorite: boolean;
          created_at: string;
        };
      };
      meal_templates: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          meal_type: string;
          description: string | null;
          created_at: string;
        };
      };
      daily_food_logs: {
        Row: {
          id: string;
          user_id: string;
          food_item_id: string;
          meal_type: string;
          log_date: string;
          quantity: number;
          unit: string;
          grams_equivalent: number;
          nutrients: Json;
          source: string;
          created_at: string;
        };
      };
      water_logs: {
        Row: {
          id: string;
          user_id: string;
          log_date: string;
          amount_ml: number;
          created_at: string;
        };
      };
      nutrition_goals: {
        Row: {
          id: string;
          user_id: string;
          daily_calories: number;
          protein_g: number;
          carbs_g: number;
          fat_g: number;
          fibre_g: number;
          water_ml: number;
          formula: string;
          updated_at: string;
        };
      };
      weight_history: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          weight_kg: number;
          created_at: string;
        };
      };
    };
  };
}
