import { FoodItem, ServingUnitType } from '../../types/food';

/**
 * Standard gram conversions for common unit types when not specified per food
 */
export const DEFAULT_UNIT_CONVERSIONS: Record<ServingUnitType, number> = {
  weight_g: 1,
  volume_ml: 1, // standard 1ml = 1g water/milk density approximation
  piece: 50,
  scoop: 33,
  slice: 30,
  cup: 150,
  tablespoon: 15,
  bowl: 200,
};

/**
 * Resolves the total weight in grams (or volume in ml) for any food item and chosen unit.
 */
export function resolveGramsEquivalent(
  food: FoodItem,
  quantity: number,
  unit: ServingUnitType
): number {
  if (quantity <= 0) return 0;

  if (unit === 'weight_g' || unit === 'volume_ml') {
    return quantity;
  }

  // Check if the food item specifies a specific serving conversion
  const customConversion = food.serving_conversions?.find(
    (c) => c.unit.toLowerCase() === unit.toLowerCase()
  );

  if (customConversion && customConversion.grams_equivalent > 0) {
    return quantity * customConversion.grams_equivalent;
  }

  // Fallback to standard unit conversions
  const fallbackGrams = DEFAULT_UNIT_CONVERSIONS[unit] || food.standard_portion_grams || 100;
  return quantity * fallbackGrams;
}

/**
 * Formats a quantity with unit cleanly (e.g. "2 pieces", "33 g", "250 ml")
 */
export function formatQuantityWithUnit(quantity: number, unit: ServingUnitType): string {
  const rounded = Number.isInteger(quantity) ? quantity.toString() : quantity.toFixed(1);
  const unitLabels: Record<ServingUnitType, string> = {
    weight_g: 'g',
    volume_ml: 'ml',
    piece: quantity === 1 ? 'piece' : 'pieces',
    scoop: quantity === 1 ? 'scoop' : 'scoops',
    slice: quantity === 1 ? 'slice' : 'slices',
    cup: quantity === 1 ? 'cup' : 'cups',
    tablespoon: quantity === 1 ? 'tbsp' : 'tbsps',
    bowl: quantity === 1 ? 'bowl' : 'bowls',
  };

  return `${rounded} ${unitLabels[unit] || unit}`;
}
