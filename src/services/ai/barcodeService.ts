import { BarcodeProductInfo } from '../../types/ai';
import { FoodItem } from '../../types/food';
import { foodDatabase } from '../seed/foodDatabase';

/**
 * Barcode & Nutrition Label Scanning Service
 */
class BarcodeService {
  // Built-in verified barcode registry
  private barcodeCatalog: Record<string, BarcodeProductInfo> = {
    '748927028669': {
      barcode: '748927028669',
      product_name: 'Optimum Nutrition Gold Standard 100% Whey Isolate (Double Rich Chocolate)',
      brand_name: 'Optimum Nutrition',
      serving_size: '1 Scoop (33g)',
      serving_size_g: 33,
      nutrients_per_100g: {
        calories_kcal: 375,
        protein_g: 75.8,
        carbs_g: 9.1,
        fat_g: 3.0,
        fibre_g: 0,
        sugar_g: 3.0,
      },
      nutrients_per_serving: {
        calories_kcal: 124,
        protein_g: 25.0,
        carbs_g: 3.0,
        fat_g: 1.0,
        fibre_g: 0,
        sugar_g: 1.0,
      },
    },
    '8901030869150': {
      barcode: '8901030869150',
      product_name: 'Amul Taaza Toned Fresh Milk (3% Fat)',
      brand_name: 'Amul',
      serving_size: '1 Glass (200ml)',
      serving_size_g: 200,
      nutrients_per_100g: {
        calories_kcal: 58,
        protein_g: 3.2,
        carbs_g: 4.7,
        fat_g: 3.0,
        fibre_g: 0,
        sugar_g: 4.7,
      },
      nutrients_per_serving: {
        calories_kcal: 116,
        protein_g: 6.4,
        carbs_g: 9.4,
        fat_g: 6.0,
        fibre_g: 0,
        sugar_g: 9.4,
      },
    },
  };

  public lookupBarcode(barcode: string): BarcodeProductInfo | undefined {
    // Check barcode catalog
    if (this.barcodeCatalog[barcode]) {
      return this.barcodeCatalog[barcode];
    }

    // Check food database for matching barcode
    const match = foodDatabase.getFoodByBarcode(barcode);
    if (match) {
      return {
        barcode: match.barcode || barcode,
        product_name: match.name,
        brand_name: match.brand_name || 'Verified',
        serving_size: `${match.standard_portion_grams}g`,
        serving_size_g: match.standard_portion_grams,
        nutrients_per_100g: match.nutrients_per_reference,
        nutrients_per_serving: match.nutrients_per_reference,
        image_url: match.image_url,
      };
    }

    return undefined;
  }
}

export const barcodeService = new BarcodeService();
