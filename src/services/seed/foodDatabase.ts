import { FoodCategory, FoodItem } from '../../types/food';
import { SEED_FOOD_ITEMS } from './indianFoods';

/**
 * In-memory searchable Food Database service.
 * Supports:
 * - Query by name, category, brand, and tags
 * - Category filter
 * - Barcode search
 * - Distinct raw vs cooked filter
 * - Custom user food registration
 */
class FoodDatabaseService {
  private foods: FoodItem[] = [...SEED_FOOD_ITEMS];

  public getAllFoods(): FoodItem[] {
    return [...this.foods];
  }

  public getFoodById(id: string): FoodItem | undefined {
    return this.foods.find((f) => f.id === id);
  }

  public getFoodByBarcode(barcode: string): FoodItem | undefined {
    return this.foods.find((f) => f.barcode === barcode);
  }

  public getFoodsByCategory(category: FoodCategory | 'all'): FoodItem[] {
    if (category === 'all') {
      return [...this.foods];
    }
    return this.foods.filter((f) => f.category === category);
  }

  public search(query: string, category?: FoodCategory | 'all'): FoodItem[] {
    const q = query.trim().toLowerCase();
    let results = this.foods;

    if (category && category !== 'all') {
      results = results.filter((f) => f.category === category);
    }

    if (!q) {
      return results;
    }

    return results.filter((f) => {
      const matchName = f.name.toLowerCase().includes(q);
      const matchBrand = f.brand_name ? f.brand_name.toLowerCase().includes(q) : false;
      const matchTags = f.tags.some((tag) => tag.toLowerCase().includes(q));
      const matchCategory = f.category.toLowerCase().includes(q);

      return matchName || matchBrand || matchTags || matchCategory;
    });
  }

  public addCustomFood(food: FoodItem): void {
    const existingIndex = this.foods.findIndex((f) => f.id === food.id);
    if (existingIndex >= 0) {
      this.foods[existingIndex] = food;
    } else {
      this.foods.unshift(food);
    }
  }

  public getCategories(): { id: FoodCategory | 'all'; label: string; icon: string }[] {
    return [
      { id: 'all', label: 'All Foods', icon: 'utensils' },
      { id: 'eggs', label: 'Eggs', icon: 'egg' },
      { id: 'protein_supplements', label: 'Supplements', icon: 'dumbbell' },
      { id: 'dairy', label: 'Dairy', icon: 'milk' },
      { id: 'rice_grains', label: 'Rice & Grains', icon: 'wheat' },
      { id: 'oats_cereals', label: 'Oats & Cereals', icon: 'bowl' },
      { id: 'pulses_legumes', label: 'Pulses & Soya', icon: 'seed' },
      { id: 'meat_seafood', label: 'Meat & Poultry', icon: 'drumstick' },
      { id: 'fruits', label: 'Fruits', icon: 'apple' },
      { id: 'vegetables', label: 'Vegetables', icon: 'salad' },
      { id: 'breads', label: 'Breads', icon: 'sandwich' },
      { id: 'nuts_seeds', label: 'Nuts & Seeds', icon: 'nut' },
    ];
  }
}

export const foodDatabase = new FoodDatabaseService();
