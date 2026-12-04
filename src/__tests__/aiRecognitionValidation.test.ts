import { validateFoodRecognitionResult } from '../services/ai/schema';
import { barcodeService } from '../services/ai/barcodeService';
import { foodDatabase } from '../services/seed/foodDatabase';

describe('AI Food Recognition Validation & Heuristics', () => {
  test('Validates multimodal JSON output schema correctly', () => {
    const rawAiOutput = {
      detected_items: [
        {
          food_name: 'Boiled Egg',
          food_state: 'boiled',
          category: 'eggs',
          estimated_quantity: 2,
          estimated_unit: 'piece',
          estimated_weight_g: 100,
          confidence: 0.94,
          reference_object_detected: 'standard ceramic plate',
          nutrition: {
            calories_kcal: 155,
            protein_g: 12.6,
            carbohydrates_g: 1.1,
            fat_g: 10.6,
            fibre_g: 0,
            sugar_g: 1.1,
          },
        },
      ],
      requires_user_confirmation: true,
      model_version: 'gemini-1.5-flash-vision',
    };

    const validated = validateFoodRecognitionResult(rawAiOutput);

    expect(validated.detected_items.length).toBe(1);
    expect(validated.detected_items[0].food_name).toBe('Boiled Egg');
    expect(validated.detected_items[0].estimated_quantity).toBe(2);
    expect(validated.detected_items[0].estimated_weight_g).toBe(100);
    expect(validated.detected_items[0].confidence).toBe(0.94);
    expect(validated.detected_items[0].portion_estimation_confidence).toBe('high');
    expect(validated.requires_user_confirmation).toBe(true);
  });

  test('Flags lower confidence detections with medium/uncertain portion confidence', () => {
    const lowerConfidenceItem = {
      detected_items: [
        {
          food_name: 'Mixed Sabzi Curry',
          food_state: 'cooked',
          estimated_quantity: 1,
          estimated_weight_g: 180,
          confidence: 0.62,
        },
      ],
    };

    const validated = validateFoodRecognitionResult(lowerConfidenceItem);
    expect(validated.detected_items[0].portion_estimation_confidence).toBe('uncertain');
  });

  test('Rejects invalid non-object input gracefully', () => {
    expect(() => validateFoodRecognitionResult(null)).toThrow();
    expect(() => validateFoodRecognitionResult('not-json')).toThrow();
  });
});

describe('Barcode Scanner & Catalog Lookup', () => {
  test('Finds Optimum Nutrition Whey Isolate barcode accurately', () => {
    const product = barcodeService.lookupBarcode('748927028669');
    expect(product).toBeDefined();
    expect(product?.brand_name).toBe('Optimum Nutrition');
    expect(product?.nutrients_per_serving.protein_g).toBe(25.0);
    expect(product?.nutrients_per_serving.calories_kcal).toBe(124);
  });

  test('Finds Amul Toned Milk barcode accurately', () => {
    const product = barcodeService.lookupBarcode('8901030869150');
    expect(product).toBeDefined();
    expect(product?.brand_name).toBe('Amul');
    expect(product?.nutrients_per_serving.calories_kcal).toBe(116);
  });

  test('Returns undefined for unknown barcode without throwing', () => {
    const unknown = barcodeService.lookupBarcode('0000000000000');
    expect(unknown).toBeUndefined();
  });
});

describe('Food Database Search & Category Filter', () => {
  test('Searches by English name and keywords successfully', () => {
    const paneerResults = foodDatabase.search('Paneer');
    expect(paneerResults.length).toBeGreaterThan(0);
    expect(paneerResults[0].name).toContain('Paneer');

    const oatsResults = foodDatabase.search('Oats');
    expect(oatsResults.length).toBeGreaterThan(0);
    expect(oatsResults[0].name).toContain('Oats');
  });

  test('Filters by categories correctly', () => {
    const dairyFoods = foodDatabase.getFoodsByCategory('dairy');
    expect(dairyFoods.length).toBeGreaterThan(0);
    expect(dairyFoods.every((f) => f.category === 'dairy')).toBe(true);
  });
});
