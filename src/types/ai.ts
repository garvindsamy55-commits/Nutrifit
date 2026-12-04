import { FoodNutrientProfile } from './food';

export interface DetectedFoodCandidate {
  food_name: string;
  food_state: 'raw' | 'cooked' | 'boiled' | 'fried' | 'grilled' | 'baked' | 'packaged';
  category: string;
  estimated_quantity: number;
  estimated_unit: string;
  estimated_weight_g: number;
  confidence: number; // 0.0 to 1.0
  portion_estimation_confidence: 'high' | 'medium' | 'uncertain';
  matched_database_food_id?: string;
  visual_cues?: string[];
  reference_object_detected?: string; // e.g. "standard plate 26cm", "spoon", "bowl"
  estimated_nutrients: FoodNutrientProfile;
}

export interface FoodRecognitionResult {
  detected_items: DetectedFoodCandidate[];
  requires_user_confirmation: true;
  image_quality_warning?: string;
  analysis_timestamp: string;
  model_version: string;
  raw_reasoning?: string;
}

export interface BarcodeProductInfo {
  barcode: string;
  product_name: string;
  brand_name: string;
  serving_size: string;
  serving_size_g: number;
  nutrients_per_100g: FoodNutrientProfile;
  nutrients_per_serving: FoodNutrientProfile;
  image_url?: string;
}
