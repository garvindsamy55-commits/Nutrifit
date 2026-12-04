import { INITIAL_DEFAULT_FOODS, INITIAL_MEAL_TEMPLATES } from '../services/db/localStore';
import { NutritionEngine } from '../services/nutrition/engine';
import { foodDatabase } from '../services/seed/foodDatabase';

describe('Personalized Default Food Quantity System ("My Daily Foods")', () => {
  test('User default library contains all 8 required staples with exact quantities', () => {
    const requiredStaples = [
      { name: 'food-egg-boiled', qty: 2, unit: 'piece' },
      { name: 'food-whey-isolate', qty: 33, unit: 'weight_g' },
      { name: 'food-cow-milk-toned', qty: 200, unit: 'volume_ml' },
      { name: 'food-rice-cooked', qty: 250, unit: 'weight_g' },
      { name: 'food-soya-chunks-raw', qty: 30, unit: 'weight_g' },
      { name: 'food-rolled-oats', qty: 50, unit: 'weight_g' },
      { name: 'food-whole-wheat-bread', qty: 2, unit: 'slice' },
      { name: 'food-banana', qty: 1, unit: 'piece' },
    ];

    for (const item of requiredStaples) {
      const match = INITIAL_DEFAULT_FOODS.find((f) => f.food_item_id === item.name);
      expect(match).toBeDefined();
      expect(match?.default_quantity).toBe(item.qty);
      expect(match?.default_unit).toBe(item.unit);
    }
  });

  test('Instant 1-tap logging of Whey Protein 33g computes exact nutrition without re-entering', () => {
    const wheyPreset = INITIAL_DEFAULT_FOODS.find((f) => f.food_item_id === 'food-whey-isolate')!;
    const food = foodDatabase.getFoodById(wheyPreset.food_item_id)!;

    const loggedNutrients = NutritionEngine.calculate(
      food,
      wheyPreset.default_quantity,
      wheyPreset.default_unit
    );

    expect(loggedNutrients.grams_equivalent).toBe(33);
    expect(loggedNutrients.calories_kcal).toBe(124);
    expect(loggedNutrients.protein_g).toBe(25.0);
  });
});

describe('Personalized Daily Meal Routines ("My Meal Routine")', () => {
  test('Breakfast template combines 2 whole eggs, 50g oats, 200ml milk', () => {
    const breakfast = INITIAL_MEAL_TEMPLATES.find((t) => t.id === 'template-breakfast')!;
    expect(breakfast).toBeDefined();
    expect(breakfast.items.length).toBe(3);

    const nutrientList = breakfast.items.map((item) => {
      const food = foodDatabase.getFoodById(item.food_item_id)!;
      return NutritionEngine.calculate(food, item.quantity, item.unit);
    });

    const mealTotal = NutritionEngine.aggregate(nutrientList);

    // 2 eggs (155 kcal, 12.6g pro) + 50g oats (195 kcal, 8.5g pro) + 200ml milk (116 kcal, 6.4g pro)
    // Total: 466 kcal, 27.5g protein
    expect(mealTotal.calories_kcal).toBe(466);
    expect(mealTotal.protein_g).toBe(27.5);
    expect(mealTotal.carbs_g).toBe(43.7);
    expect(mealTotal.fat_g).toBe(20.1);
  });

  test('Lunch template combines 250g cooked rice, 100g boiled soya, 150g curd', () => {
    const lunch = INITIAL_MEAL_TEMPLATES.find((t) => t.id === 'template-lunch')!;
    expect(lunch).toBeDefined();

    const nutrientList = lunch.items.map((item) => {
      const food = foodDatabase.getFoodById(item.food_item_id)!;
      return NutritionEngine.calculate(food, item.quantity, item.unit);
    });

    const mealTotal = NutritionEngine.aggregate(nutrientList);
    // High protein vegetarian lunch
    expect(mealTotal.protein_g).toBeGreaterThan(25);
    expect(mealTotal.calories_kcal).toBeGreaterThan(450);
  });
});
