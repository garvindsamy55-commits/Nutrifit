import { DetectedFoodCandidate, FoodRecognitionResult } from '../../types/ai';

export function validateFoodRecognitionResult(data: any): FoodRecognitionResult {
  if (!data || typeof data !== 'object') {
    throw new Error('AI Response is not a valid JSON object');
  }

  const detected_items: DetectedFoodCandidate[] = [];

  const rawItems = Array.isArray(data.detected_items) ? data.detected_items : [];

  for (const raw of rawItems) {
    if (!raw.food_name || typeof raw.food_name !== 'string') {
      continue;
    }

    const estimatedQty = Number(raw.estimated_quantity) > 0 ? Number(raw.estimated_quantity) : 1;
    const estimatedWeight = Number(raw.estimated_weight_g) > 0 ? Number(raw.estimated_weight_g) : 100;
    const confidence = Math.min(Math.max(Number(raw.confidence) || 0.8, 0), 1);

    const portionConfidence: 'high' | 'medium' | 'uncertain' =
      confidence > 0.85 ? 'high' : confidence > 0.65 ? 'medium' : 'uncertain';

    const nutrients = raw.nutrition || raw.estimated_nutrients || {};

    detected_items.push({
      food_name: raw.food_name,
      food_state: raw.food_state || 'cooked',
      category: raw.category || 'general',
      estimated_quantity: estimatedQty,
      estimated_unit: raw.estimated_unit || 'piece',
      estimated_weight_g: estimatedWeight,
      confidence,
      portion_estimation_confidence: portionConfidence,
      matched_database_food_id: raw.matched_database_food_id,
      visual_cues: Array.isArray(raw.visual_cues) ? raw.visual_cues : [],
      reference_object_detected: raw.reference_object_detected || undefined,
      estimated_nutrients: {
        calories_kcal: Number(nutrients.calories_kcal) || 0,
        protein_g: Number(nutrients.protein_g) || 0,
        carbs_g: Number(nutrients.carbs_g) || 0,
        fat_g: Number(nutrients.fat_g) || 0,
        fibre_g: Number(nutrients.fibre_g) || 0,
        sugar_g: Number(nutrients.sugar_g) || 0,
      },
    });
  }

  return {
    detected_items,
    requires_user_confirmation: true,
    image_quality_warning: data.image_quality_warning,
    analysis_timestamp: new Date().toISOString(),
    model_version: data.model_version || 'gemini-1.5-flash-vision',
    raw_reasoning: data.reasoning || data.notes,
  };
}
