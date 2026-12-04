import { NutritionEngine } from '../services/nutrition/engine';
import { calculateBMR, calculatePersonalizedGoals, calculateTDEE } from '../services/nutrition/tdee';
import { resolveGramsEquivalent, formatQuantityWithUnit } from '../services/nutrition/units';
import { SEED_FOOD_ITEMS } from '../services/seed/indianFoods';
import { FoodItem } from '../types/food';

describe('NutritionEngine Calculations', () => {
  const boiledEgg = SEED_FOOD_ITEMS.find((f) => f.id === 'food-egg-boiled')!;
  const wheyProtein = SEED_FOOD_ITEMS.find((f) => f.id === 'food-whey-isolate')!;
  const cookedRice = SEED_FOOD_ITEMS.find((f) => f.id === 'food-rice-cooked')!;
  const rawRice = SEED_FOOD_ITEMS.find((f) => f.id === 'food-rice-raw')!;
  const tonedMilk = SEED_FOOD_ITEMS.find((f) => f.id === 'food-cow-milk-toned')!;
  const oats = SEED_FOOD_ITEMS.find((f) => f.id === 'food-rolled-oats')!;
  const rawSoya = SEED_FOOD_ITEMS.find((f) => f.id === 'food-soya-chunks-raw')!;
  const boiledSoya = SEED_FOOD_ITEMS.find((f) => f.id === 'food-soya-chunks-boiled')!;

  test('User scenario: 2 Whole Boiled Eggs calculation', () => {
    // 1 egg = 50g -> 2 eggs = 100g
    // Ref: 100g has 155 kcal, 12.6g protein, 1.1g carbs, 10.6g fat
    const result = NutritionEngine.calculate(boiledEgg, 2, 'piece');

    expect(result.grams_equivalent).toBe(100);
    expect(result.calories_kcal).toBe(155);
    expect(result.protein_g).toBe(12.6);
    expect(result.carbs_g).toBe(1.1);
    expect(result.fat_g).toBe(10.6);
  });

  test('User scenario: 33 g Whey Protein Isolate calculation', () => {
    // 1 scoop = 33g
    // Ref per 100g: 375 kcal, 75.8g protein, 9.1g carbs, 3.0g fat
    // 33g should be: 375 * 0.33 = ~124 kcal, 75.8 * 0.33 = 25.0g protein
    const result = NutritionEngine.calculate(wheyProtein, 33, 'weight_g');

    expect(result.grams_equivalent).toBe(33);
    expect(result.calories_kcal).toBe(124);
    expect(result.protein_g).toBe(25.0);
    expect(result.fat_g).toBe(1.0);
  });

  test('User scenario: 200 ml Cow Milk calculation', () => {
    // Ref per 100ml: 58 kcal, 3.2g protein, 4.7g carbs, 3.0g fat
    // 200ml should be: 116 kcal, 6.4g protein, 9.4g carbs, 6.0g fat
    const result = NutritionEngine.calculate(tonedMilk, 200, 'volume_ml');

    expect(result.grams_equivalent).toBe(200);
    expect(result.calories_kcal).toBe(116);
    expect(result.protein_g).toBe(6.4);
    expect(result.carbs_g).toBe(9.4);
    expect(result.fat_g).toBe(6.0);
  });

  test('User scenario: 250 g Cooked Rice calculation', () => {
    // Ref per 100g cooked: 130 kcal, 2.7g protein, 28.2g carbs, 0.3g fat
    // 250g cooked: 130 * 2.5 = 325 kcal, 2.7 * 2.5 = 6.8g protein, 28.2 * 2.5 = 70.5g carbs
    const result = NutritionEngine.calculate(cookedRice, 250, 'weight_g');

    expect(result.grams_equivalent).toBe(250);
    expect(result.calories_kcal).toBe(325);
    expect(result.protein_g).toBe(6.8);
    expect(result.carbs_g).toBe(70.5);
    expect(result.fat_g).toBe(0.8);
  });

  test('User scenario: 50 g Rolled Oats calculation', () => {
    // Ref per 100g: 389 kcal, 16.9g protein, 66.3g carbs, 6.9g fat, 10.6g fibre
    // 50g: 389 * 0.5 = 195 kcal, 16.9 * 0.5 = 8.5g protein, 33.2g carbs, 3.5g fat, 5.3g fibre
    const result = NutritionEngine.calculate(oats, 50, 'weight_g');

    expect(result.grams_equivalent).toBe(50);
    expect(result.calories_kcal).toBe(195);
    expect(result.protein_g).toBe(8.5);
    expect(result.carbs_g).toBe(33.2);
    expect(result.fat_g).toBe(3.5);
    expect(result.fibre_g).toBe(5.3);
  });

  test('CRITICAL: Distinct Raw vs Cooked Rice values must not collide', () => {
    const rawResult100g = NutritionEngine.calculate(rawRice, 100, 'weight_g');
    const cookedResult100g = NutritionEngine.calculate(cookedRice, 100, 'weight_g');

    // 100g raw rice has ~360 kcal, 100g cooked rice has ~130 kcal
    expect(rawResult100g.calories_kcal).toBe(360);
    expect(cookedResult100g.calories_kcal).toBe(130);
    expect(rawResult100g.calories_kcal).toBeGreaterThan(cookedResult100g.calories_kcal * 2.5);
    expect(rawRice.preparation_state).toBe('raw');
    expect(cookedRice.preparation_state).toBe('cooked');
  });

  test('CRITICAL: Distinct Raw vs Boiled Soya Chunks', () => {
    const rawSoyaResult = NutritionEngine.calculate(rawSoya, 30, 'weight_g');
    const boiledSoyaResult = NutritionEngine.calculate(boiledSoya, 100, 'weight_g');

    // 30g dry soya chunks provides ~15.6g protein
    expect(rawSoyaResult.protein_g).toBe(15.6);
    // 100g boiled soya provides ~17.3g protein
    expect(boiledSoyaResult.protein_g).toBe(17.3);
    expect(rawSoya.preparation_state).toBe('raw');
    expect(boiledSoya.preparation_state).toBe('boiled');
  });

  test('Nutrient aggregation across a full meal', () => {
    // Meal: 2 Boiled Eggs + 50g Oats + 200ml Milk
    const eggNutrients = NutritionEngine.calculate(boiledEgg, 2, 'piece');
    const oatNutrients = NutritionEngine.calculate(oats, 50, 'weight_g');
    const milkNutrients = NutritionEngine.calculate(tonedMilk, 200, 'volume_ml');

    const total = NutritionEngine.aggregate([eggNutrients, oatNutrients, milkNutrients]);

    expect(total.calories_kcal).toBe(155 + 195 + 116); // 466 kcal
    expect(total.protein_g).toBe(Math.round((12.6 + 8.5 + 6.4) * 10) / 10); // 27.5g
    expect(total.grams_equivalent).toBe(100 + 50 + 200); // 350g
  });
});

describe('TDEE & Personalized Fitness Goal Engine', () => {
  test('Mifflin-St Jeor calculation for a 25yo male, 75kg, 178cm', () => {
    // Men: (10 * 75) + (6.25 * 178) - (5 * 25) + 5 = 750 + 1112.5 - 125 + 5 = 1742.5 -> 1743
    const bmr = calculateBMR(75, 178, 25, 'male');
    expect(bmr).toBe(1743);

    // Moderately active multiplier = 1.55 -> 1742.5 * 1.55 = 2700.875 -> 2701
    const tdee = calculateTDEE(bmr, 'moderately_active');
    expect(tdee).toBe(2702);
  });

  test('Muscle gain goal generates calorie surplus and 2.0g/kg protein target', () => {
    const goals = calculatePersonalizedGoals({
      userId: 'test-user-1',
      weightKg: 70,
      heightCm: 175,
      age: 24,
      gender: 'male',
      activityLevel: 'moderately_active',
      fitnessObjective: 'muscle_gain',
    });

    expect(goals.daily_calories).toBeGreaterThan(goals.tdee);
    expect(goals.protein_g).toBe(140); // 70kg * 2.0 = 140g protein
    expect(goals.water_ml).toBeGreaterThanOrEqual(2500);
  });

  test('Weight loss goal respects safe calorie deficit floor', () => {
    const goals = calculatePersonalizedGoals({
      userId: 'test-user-2',
      weightKg: 50,
      heightCm: 155,
      age: 30,
      gender: 'female',
      activityLevel: 'sedentary',
      fitnessObjective: 'weight_loss',
    });

    // Calorie floor for females is 1250 kcal
    expect(goals.daily_calories).toBeGreaterThanOrEqual(1250);
  });
});

describe('Unit & Serving Resolution', () => {
  const egg = SEED_FOOD_ITEMS.find((f) => f.id === 'food-egg-boiled')!;
  const bread = SEED_FOOD_ITEMS.find((f) => f.id === 'food-whole-wheat-bread')!;

  test('Resolves custom piece weights correctly', () => {
    expect(resolveGramsEquivalent(egg, 2, 'piece')).toBe(100);
    expect(resolveGramsEquivalent(bread, 2, 'slice')).toBe(60);
  });

  test('Formats quantity strings legibly', () => {
    expect(formatQuantityWithUnit(2, 'piece')).toBe('2 pieces');
    expect(formatQuantityWithUnit(1, 'piece')).toBe('1 piece');
    expect(formatQuantityWithUnit(33, 'weight_g')).toBe('33 g');
    expect(formatQuantityWithUnit(200, 'volume_ml')).toBe('200 ml');
  });
});
