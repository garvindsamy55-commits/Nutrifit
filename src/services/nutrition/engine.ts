import { FoodItem, FoodNutrientProfile, ServingUnitType } from '../../types/food';
import { CalculatedNutrients } from '../../types/nutrition';
import { resolveGramsEquivalent } from './units';

/**
 * Core Nutrition Calculation Engine
 * 
 * Standard Formula:
 * Consumed Nutrient = (Nutrient per 100g/100ml * Consumed Weight/Volume in g/ml) / 100
 * 
 * Guarantees:
 * - Deterministic, floating-point rounded output to 1 decimal place (calories to nearest integer).
 * - Distinguishes raw vs cooked states explicitly through separate food records.
 * - Handles both volume-based foods (ml) and weight-based foods (g).
 */
export class NutritionEngine {
  /**
   * Round to 1 decimal place
   */
  private static round1(val: number): number {
    return Math.round(val * 10) / 10;
  }

  /**
   * Round calories to nearest whole number
   */
  private static roundCalories(val: number): number {
    return Math.round(val);
  }

  /**
   * Calculate nutrients for a specific food and quantity
   */
  public static calculate(
    food: FoodItem,
    quantity: number,
    unit: ServingUnitType = food.default_display_unit
  ): CalculatedNutrients {
    if (quantity <= 0) {
      return {
        weight_or_volume: 0,
        unit,
        grams_equivalent: 0,
        calories_kcal: 0,
        protein_g: 0,
        carbs_g: 0,
        fat_g: 0,
        fibre_g: 0,
        sugar_g: 0,
        sodium_mg: 0,
        potassium_mg: 0,
        calcium_mg: 0,
        iron_mg: 0,
      };
    }

    const gramsEquivalent = resolveGramsEquivalent(food, quantity, unit);
    const factor = gramsEquivalent / 100.0;
    const ref = food.nutrients_per_reference;

    return {
      weight_or_volume: quantity,
      unit,
      grams_equivalent: this.round1(gramsEquivalent),
      calories_kcal: this.roundCalories(ref.calories_kcal * factor),
      protein_g: this.round1(ref.protein_g * factor),
      carbs_g: this.round1(ref.carbs_g * factor),
      fat_g: this.round1(ref.fat_g * factor),
      fibre_g: this.round1(ref.fibre_g * factor),
      sugar_g: this.round1((ref.sugar_g || 0) * factor),
      sodium_mg: this.round1((ref.sodium_mg || 0) * factor),
      potassium_mg: this.round1((ref.potassium_mg || 0) * factor),
      calcium_mg: this.round1((ref.calcium_mg || 0) * factor),
      iron_mg: this.round1((ref.iron_mg || 0) * factor),
    };
  }

  /**
   * Sum multiple calculated nutrients into an aggregate total
   */
  public static aggregate(nutrientList: CalculatedNutrients[]): CalculatedNutrients {
    const total: CalculatedNutrients = {
      weight_or_volume: 0,
      unit: 'weight_g',
      grams_equivalent: 0,
      calories_kcal: 0,
      protein_g: 0,
      carbs_g: 0,
      fat_g: 0,
      fibre_g: 0,
      sugar_g: 0,
      sodium_mg: 0,
      potassium_mg: 0,
      calcium_mg: 0,
      iron_mg: 0,
    };

    for (const item of nutrientList) {
      total.grams_equivalent += item.grams_equivalent;
      total.calories_kcal += item.calories_kcal;
      total.protein_g += item.protein_g;
      total.carbs_g += item.carbs_g;
      total.fat_g += item.fat_g;
      total.fibre_g += item.fibre_g;
      total.sugar_g += item.sugar_g;
      total.sodium_mg += item.sodium_mg;
      total.potassium_mg += item.potassium_mg;
      total.calcium_mg += item.calcium_mg;
      total.iron_mg += item.iron_mg;
    }

    // Round aggregates
    total.grams_equivalent = this.round1(total.grams_equivalent);
    total.calories_kcal = this.roundCalories(total.calories_kcal);
    total.protein_g = this.round1(total.protein_g);
    total.carbs_g = this.round1(total.carbs_g);
    total.fat_g = this.round1(total.fat_g);
    total.fibre_g = this.round1(total.fibre_g);
    total.sugar_g = this.round1(total.sugar_g);
    total.sodium_mg = this.round1(total.sodium_mg);
    total.potassium_mg = this.round1(total.potassium_mg);
    total.calcium_mg = this.round1(total.calcium_mg);
    total.iron_mg = this.round1(total.iron_mg);

    return total;
  }

  /**
   * Calculates macronutrient percentage breakdown of total calories
   * Protein: 4 kcal/g, Carbs: 4 kcal/g, Fat: 9 kcal/g
   */
  public static calculateMacroPercentages(proteinG: number, carbsG: number, fatG: number): {
    proteinPercent: number;
    carbsPercent: number;
    fatPercent: number;
  } {
    const proteinCal = proteinG * 4;
    const carbsCal = carbsG * 4;
    const fatCal = fatG * 9;
    const totalCal = proteinCal + carbsCal + fatCal;

    if (totalCal <= 0) {
      return { proteinPercent: 0, carbsPercent: 0, fatPercent: 0 };
    }

    return {
      proteinPercent: Math.round((proteinCal / totalCal) * 100),
      carbsPercent: Math.round((carbsCal / totalCal) * 100),
      fatPercent: Math.round((fatCal / totalCal) * 100),
    };
  }
}
