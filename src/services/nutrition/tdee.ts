import { ActivityLevel, FitnessObjective, Gender, NutritionGoals } from '../../types/user';

/**
 * Mifflin-St Jeor Equation for Basal Metabolic Rate (BMR):
 * Men:   BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age in years) + 5
 * Women: BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age in years) - 161
 * Neutral: average of men & women (-78)
 */
export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === 'male') {
    return Math.round(base + 5);
  } else if (gender === 'female') {
    return Math.round(base - 161);
  } else {
    return Math.round(base - 78);
  }
}

/**
 * Physical Activity Multipliers
 */
export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2, // Little to no exercise
  lightly_active: 1.375, // Light exercise 1-3 days/week
  moderately_active: 1.55, // Moderate exercise 3-5 days/week
  very_active: 1.725, // Hard exercise 6-7 days/week
  extra_active: 1.9, // Very hard exercise / physical job
};

/**
 * Calculate Total Daily Energy Expenditure (TDEE)
 */
export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || 1.2;
  return Math.round(bmr * multiplier);
}

export interface GoalCalculationInput {
  userId: string;
  weightKg: number;
  heightCm: number;
  age: number;
  gender: Gender;
  activityLevel: ActivityLevel;
  fitnessObjective: FitnessObjective;
}

/**
 * Calculates estimated daily calorie & macronutrient targets.
 * Clearly labeled as scientific estimates based on Mifflin-St Jeor formula,
 * avoiding unhealthy calorie deficits (minimum safety floor of 1,200 kcal for women, 1,500 kcal for men).
 */
export function calculatePersonalizedGoals(input: GoalCalculationInput): NutritionGoals {
  const bmr = calculateBMR(input.weightKg, input.heightCm, input.age, input.gender);
  const tdee = calculateTDEE(bmr, input.activityLevel);

  let targetCalories = tdee;
  let proteinRatio = 2.0; // g per kg of bodyweight
  let fatPercentOfCalories = 0.25;

  switch (input.fitnessObjective) {
    case 'weight_loss':
      // Moderate healthy deficit: -400 kcal (approx 0.4kg/week loss)
      targetCalories = tdee - 400;
      proteinRatio = 2.2; // higher protein to preserve lean muscle during deficit
      fatPercentOfCalories = 0.25;
      break;

    case 'muscle_gain':
      // Moderate surplus: +300 kcal
      targetCalories = tdee + 300;
      proteinRatio = 2.0;
      fatPercentOfCalories = 0.25;
      break;

    case 'weight_maintenance':
    case 'general_fitness':
    default:
      targetCalories = tdee;
      proteinRatio = 1.8;
      fatPercentOfCalories = 0.25;
      break;
  }

  // Safety floor check
  const minimumCalorieFloor = input.gender === 'female' ? 1250 : 1500;
  if (targetCalories < minimumCalorieFloor) {
    targetCalories = minimumCalorieFloor;
  }

  // Calculate macronutrients
  // 1. Protein: based on bodyweight (g * 4 kcal)
  const proteinG = Math.round(input.weightKg * proteinRatio);
  const proteinKcal = proteinG * 4;

  // 2. Fat: 25% of total calories (g * 9 kcal)
  const fatKcal = targetCalories * fatPercentOfCalories;
  const fatG = Math.round(fatKcal / 9);

  // 3. Carbohydrates: remaining calories divided by 4 kcal
  const remainingKcal = Math.max(0, targetCalories - (proteinKcal + fatKcal));
  const carbsG = Math.round(remainingKcal / 4);

  // 4. Fibre: standard 14g per 1000 kcal recommendation
  const fibreG = Math.round((targetCalories / 1000) * 14);

  // 5. Water: baseline 35ml per kg + activity bonus
  let waterMl = Math.round(input.weightKg * 35);
  if (input.activityLevel === 'moderately_active' || input.activityLevel === 'very_active') {
    waterMl += 500;
  } else if (input.activityLevel === 'extra_active') {
    waterMl += 800;
  }
  waterMl = Math.max(2000, waterMl); // At least 2,000 ml

  return {
    id: `goals-${input.userId}`,
    user_id: input.userId,
    daily_calories: targetCalories,
    protein_g: proteinG,
    carbs_g: carbsG,
    fat_g: fatG,
    fibre_g: fibreG,
    water_ml: waterMl,
    formula: 'mifflin_st_jeor',
    is_customized: false,
    bmr,
    tdee,
    updated_at: new Date().toISOString(),
  };
}
