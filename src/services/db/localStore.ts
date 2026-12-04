import AsyncStorage from '@react-native-async-storage/async-storage';
import { FoodItem, UserDefaultFoodQuantity } from '../../types/food';
import { FoodLogEntry, MealType, WaterLogEntry } from '../../types/meal';
import { MealRoutineTemplate } from '../../types/template';
import { NutritionGoals, UserProfile, WeightRecord } from '../../types/user';
import { foodDatabase } from '../seed/foodDatabase';
import { NutritionEngine } from '../nutrition/engine';

const STORAGE_KEYS = {
  CURRENT_USER: 'nutrifit_current_user',
  NUTRITION_GOALS: 'nutrifit_nutrition_goals',
  DEFAULT_FOODS: 'nutrifit_user_default_foods',
  MEAL_TEMPLATES: 'nutrifit_meal_templates',
  DAILY_FOOD_LOGS: 'nutrifit_daily_food_logs',
  WATER_LOGS: 'nutrifit_water_logs',
  WEIGHT_RECORDS: 'nutrifit_weight_records',
  FAVORITE_FOOD_IDS: 'nutrifit_favorite_food_ids',
  THEME_MODE: 'nutrifit_theme_mode',
};

// Initial default user for immediate out-of-the-box functionality
export const INITIAL_USER: UserProfile = {
  id: 'user-default-1',
  email: 'garvit@nutrifit.ai',
  name: 'Garvit Sharma',
  age: 26,
  height_cm: 178,
  weight_kg: 74,
  gender: 'male',
  activity_level: 'moderately_active',
  fitness_objective: 'muscle_gain',
  is_onboarded: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

// Initial goals: Muscle gain target ~2,450 kcal, 148g protein
export const INITIAL_GOALS: NutritionGoals = {
  id: 'goals-user-default-1',
  user_id: 'user-default-1',
  daily_calories: 2450,
  protein_g: 148,
  carbs_g: 280,
  fat_g: 68,
  fibre_g: 32,
  water_ml: 3000,
  formula: 'mifflin_st_jeor',
  is_customized: false,
  bmr: 1730,
  tdee: 2680,
  updated_at: new Date().toISOString(),
};

// Pre-seeded personalized default foods matching user requirements!
export const INITIAL_DEFAULT_FOODS: UserDefaultFoodQuantity[] = [
  {
    id: 'def-1',
    user_id: 'user-default-1',
    food_item_id: 'food-egg-boiled',
    default_quantity: 2,
    default_unit: 'piece',
    preset_name: '2 Whole Eggs',
    is_favorite: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'def-2',
    user_id: 'user-default-1',
    food_item_id: 'food-whey-isolate',
    default_quantity: 33,
    default_unit: 'weight_g',
    preset_name: 'Post-Workout Scoop',
    is_favorite: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'def-3',
    user_id: 'user-default-1',
    food_item_id: 'food-cow-milk-toned',
    default_quantity: 200,
    default_unit: 'volume_ml',
    preset_name: '1 Glass Milk',
    is_favorite: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'def-4',
    user_id: 'user-default-1',
    food_item_id: 'food-rice-cooked',
    default_quantity: 250,
    default_unit: 'weight_g',
    preset_name: 'Lunch Rice Portion',
    is_favorite: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'def-5',
    user_id: 'user-default-1',
    food_item_id: 'food-soya-chunks-raw',
    default_quantity: 30,
    default_unit: 'weight_g',
    preset_name: 'Dry Soya Serving',
    is_favorite: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'def-6',
    user_id: 'user-default-1',
    food_item_id: 'food-rolled-oats',
    default_quantity: 50,
    default_unit: 'weight_g',
    preset_name: 'Morning Oats',
    is_favorite: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'def-7',
    user_id: 'user-default-1',
    food_item_id: 'food-whole-wheat-bread',
    default_quantity: 2,
    default_unit: 'slice',
    preset_name: '2 Slices Toast',
    is_favorite: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'def-8',
    user_id: 'user-default-1',
    food_item_id: 'food-banana',
    default_quantity: 1,
    default_unit: 'piece',
    preset_name: '1 Medium Banana',
    is_favorite: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'def-9',
    user_id: 'user-default-1',
    food_item_id: 'food-ragi-flour',
    default_quantity: 50,
    default_unit: 'weight_g',
    preset_name: 'Daily Ragi Flour Portion',
    is_favorite: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// Pre-seeded Meal Routine Templates
export const INITIAL_MEAL_TEMPLATES: MealRoutineTemplate[] = [
  {
    id: 'template-breakfast',
    user_id: 'user-default-1',
    name: 'My Breakfast',
    meal_type: 'breakfast',
    description: 'Power breakfast with eggs, rolled oats and warm milk',
    is_favorite: true,
    items: [
      { id: 'item-1', food_item_id: 'food-egg-boiled', quantity: 2, unit: 'piece', order: 1 },
      { id: 'item-2', food_item_id: 'food-rolled-oats', quantity: 50, unit: 'weight_g', order: 2 },
      { id: 'item-3', food_item_id: 'food-cow-milk-toned', quantity: 200, unit: 'volume_ml', order: 3 },
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'template-lunch',
    user_id: 'user-default-1',
    name: 'My Lunch',
    meal_type: 'lunch',
    description: 'High-protein vegetarian lunch with rice, boiled soya chunks & broccoli',
    is_favorite: true,
    items: [
      { id: 'item-4', food_item_id: 'food-rice-cooked', quantity: 250, unit: 'weight_g', order: 1 },
      { id: 'item-5', food_item_id: 'food-soya-chunks-boiled', quantity: 100, unit: 'weight_g', order: 2 },
      { id: 'item-6', food_item_id: 'food-curd-dahi', quantity: 150, unit: 'bowl', order: 3 },
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'template-postworkout',
    user_id: 'user-default-1',
    name: 'My Post-Workout',
    meal_type: 'snacks',
    description: 'Fast recovery shake: Whey isolate and banana',
    is_favorite: true,
    items: [
      { id: 'item-7', food_item_id: 'food-whey-isolate', quantity: 33, unit: 'weight_g', order: 1 },
      { id: 'item-8', food_item_id: 'food-banana', quantity: 1, unit: 'piece', order: 2 },
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'template-dinner',
    user_id: 'user-default-1',
    name: 'My Dinner',
    meal_type: 'dinner',
    description: 'Lean grilled chicken with yellow moong dal & steamed veggies',
    is_favorite: true,
    items: [
      { id: 'item-9', food_item_id: 'food-chicken-breast-grilled', quantity: 150, unit: 'weight_g', order: 1 },
      { id: 'item-10', food_item_id: 'food-dal-moong-cooked', quantity: 180, unit: 'bowl', order: 2 },
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export class LocalStoreService {
  // USER PROFILE
  public async getUserProfile(): Promise<UserProfile> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (!raw) {
      await this.saveUserProfile(INITIAL_USER);
      return INITIAL_USER;
    }
    return JSON.parse(raw);
  }

  public async saveUserProfile(profile: UserProfile): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(profile));
  }

  // NUTRITION GOALS
  public async getGoals(): Promise<NutritionGoals> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.NUTRITION_GOALS);
    if (!raw) {
      await this.saveGoals(INITIAL_GOALS);
      return INITIAL_GOALS;
    }
    return JSON.parse(raw);
  }

  public async saveGoals(goals: NutritionGoals): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.NUTRITION_GOALS, JSON.stringify(goals));
  }

  // DEFAULT FOOD QUANTITIES ("My Daily Foods")
  public async getDefaultFoods(): Promise<UserDefaultFoodQuantity[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.DEFAULT_FOODS);
    let list: UserDefaultFoodQuantity[] = raw ? JSON.parse(raw) : INITIAL_DEFAULT_FOODS;

    // Hydrate food items
    list = list.map((item) => ({
      ...item,
      food_item: foodDatabase.getFoodById(item.food_item_id),
    }));

    if (!raw) {
      await this.saveDefaultFoods(list);
    }
    return list;
  }

  public async saveDefaultFoods(list: UserDefaultFoodQuantity[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.DEFAULT_FOODS, JSON.stringify(list));
  }

  public async saveOrUpdateDefaultFood(
    item: Omit<UserDefaultFoodQuantity, 'id' | 'created_at' | 'updated_at'> & { id?: string }
  ): Promise<UserDefaultFoodQuantity> {
    const current = await this.getDefaultFoods();
    const id = item.id || `def-${Date.now()}`;
    const now = new Date().toISOString();

    const existingIndex = current.findIndex((d) => d.id === id || (d.food_item_id === item.food_item_id && !item.id));

    const newItem: UserDefaultFoodQuantity = {
      id,
      user_id: item.user_id,
      food_item_id: item.food_item_id,
      food_item: foodDatabase.getFoodById(item.food_item_id),
      default_quantity: item.default_quantity,
      default_unit: item.default_unit,
      preset_name: item.preset_name,
      is_favorite: item.is_favorite ?? true,
      notes: item.notes,
      created_at: existingIndex >= 0 ? current[existingIndex].created_at : now,
      updated_at: now,
    };

    if (existingIndex >= 0) {
      current[existingIndex] = newItem;
    } else {
      current.push(newItem);
    }

    await this.saveDefaultFoods(current);
    return newItem;
  }

  public async deleteDefaultFood(id: string): Promise<void> {
    const current = await this.getDefaultFoods();
    const updated = current.filter((d) => d.id !== id);
    await this.saveDefaultFoods(updated);
  }

  // MEAL TEMPLATES ("My Meal Routine")
  public async getMealTemplates(): Promise<MealRoutineTemplate[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.MEAL_TEMPLATES);
    let list: MealRoutineTemplate[] = raw ? JSON.parse(raw) : INITIAL_MEAL_TEMPLATES;

    // Hydrate template food items
    list = list.map((template) => ({
      ...template,
      items: template.items.map((item) => ({
        ...item,
        food_item: foodDatabase.getFoodById(item.food_item_id),
      })),
    }));

    if (!raw) {
      await this.saveMealTemplates(list);
    }
    return list;
  }

  public async saveMealTemplates(list: MealRoutineTemplate[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.MEAL_TEMPLATES, JSON.stringify(list));
  }

  public async saveOrUpdateMealTemplate(template: MealRoutineTemplate): Promise<void> {
    const current = await this.getMealTemplates();
    const existingIndex = current.findIndex((t) => t.id === template.id);
    if (existingIndex >= 0) {
      current[existingIndex] = template;
    } else {
      current.push(template);
    }
    await this.saveMealTemplates(current);
  }

  public async deleteMealTemplate(id: string): Promise<void> {
    const current = await this.getMealTemplates();
    const updated = current.filter((t) => t.id !== id);
    await this.saveMealTemplates(updated);
  }

  // DAILY FOOD LOGS
  public async getAllFoodLogs(): Promise<FoodLogEntry[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_FOOD_LOGS);
    if (!raw) {
      // Seed with sample logs for today so the app displays vibrant live data on first launch!
      const initialLogs = this.createInitialSampleLogs();
      await this.saveAllFoodLogs(initialLogs);
      return initialLogs;
    }
    return JSON.parse(raw);
  }

  public async saveAllFoodLogs(logs: FoodLogEntry[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.DAILY_FOOD_LOGS, JSON.stringify(logs));
  }

  public async getFoodLogsByDate(dateStr: string): Promise<FoodLogEntry[]> {
    const all = await this.getAllFoodLogs();
    return all.filter((l) => l.log_date === dateStr);
  }

  public async logFood(entry: Omit<FoodLogEntry, 'id' | 'logged_at'>): Promise<FoodLogEntry> {
    const all = await this.getAllFoodLogs();
    const newEntry: FoodLogEntry = {
      ...entry,
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      logged_at: new Date().toISOString(),
    };
    all.push(newEntry);
    await this.saveAllFoodLogs(all);
    return newEntry;
  }

  public async deleteFoodLog(id: string): Promise<void> {
    const all = await this.getAllFoodLogs();
    const updated = all.filter((l) => l.id !== id);
    await this.saveAllFoodLogs(updated);
  }

  // WATER LOGS
  public async getWaterLogsByDate(dateStr: string): Promise<WaterLogEntry[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.WATER_LOGS);
    const all: WaterLogEntry[] = raw ? JSON.parse(raw) : [];
    return all.filter((w) => w.log_date === dateStr);
  }

  public async logWater(dateStr: string, amountMl: number, userId: string): Promise<WaterLogEntry> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.WATER_LOGS);
    const all: WaterLogEntry[] = raw ? JSON.parse(raw) : [];
    const entry: WaterLogEntry = {
      id: `water-${Date.now()}`,
      user_id: userId,
      log_date: dateStr,
      amount_ml: amountMl,
      logged_at: new Date().toISOString(),
    };
    all.push(entry);
    await AsyncStorage.setItem(STORAGE_KEYS.WATER_LOGS, JSON.stringify(all));
    return entry;
  }

  public async getTodayWaterTotal(dateStr: string): Promise<number> {
    const logs = await this.getWaterLogsByDate(dateStr);
    return logs.reduce((sum, item) => sum + item.amount_ml, 0);
  }

  // WEIGHT HISTORY
  public async getWeightHistory(): Promise<WeightRecord[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.WEIGHT_RECORDS);
    if (!raw) {
      const initial: WeightRecord[] = [
        { id: 'w1', user_id: 'user-default-1', date: '2026-11-19', weight_kg: 74.8, created_at: new Date().toISOString() },
        { id: 'w2', user_id: 'user-default-1', date: '2026-11-21', weight_kg: 74.5, created_at: new Date().toISOString() },
        { id: 'w3', user_id: 'user-default-1', date: '2026-11-23', weight_kg: 74.2, created_at: new Date().toISOString() },
        { id: 'w4', user_id: 'user-default-1', date: '2026-11-25', weight_kg: 74.0, created_at: new Date().toISOString() },
      ];
      await AsyncStorage.setItem(STORAGE_KEYS.WEIGHT_RECORDS, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  }

  public async addWeightRecord(weightKg: number, dateStr: string, userId: string): Promise<WeightRecord> {
    const history = await this.getWeightHistory();
    const entry: WeightRecord = {
      id: `w-${Date.now()}`,
      user_id: userId,
      date: dateStr,
      weight_kg: weightKg,
      created_at: new Date().toISOString(),
    };
    history.push(entry);
    await AsyncStorage.setItem(STORAGE_KEYS.WEIGHT_RECORDS, JSON.stringify(history));
    return entry;
  }

  // THEME PREFERENCE
  public async getThemeMode(): Promise<'light' | 'dark' | 'system'> {
    const val = await AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE);
    return (val as 'light' | 'dark' | 'system') || 'dark';
  }

  public async setThemeMode(mode: 'light' | 'dark' | 'system'): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, mode);
  }

  // Helper: Initial sample logs for today
  private createInitialSampleLogs(): FoodLogEntry[] {
    const today = new Date().toISOString().split('T')[0];
    const egg = foodDatabase.getFoodById('food-egg-boiled')!;
    const oats = foodDatabase.getFoodById('food-rolled-oats')!;
    const milk = foodDatabase.getFoodById('food-cow-milk-toned')!;
    const whey = foodDatabase.getFoodById('food-whey-isolate')!;

    return [
      {
        id: 'seed-log-1',
        user_id: 'user-default-1',
        food_item_id: egg.id,
        food_item: egg,
        meal_type: 'breakfast',
        log_date: today,
        quantity: 2,
        unit: 'piece',
        grams_equivalent: 100,
        nutrients: NutritionEngine.calculate(egg, 2, 'piece'),
        logged_at: `${today}T08:30:00.000Z`,
        source: 'default_food',
      },
      {
        id: 'seed-log-2',
        user_id: 'user-default-1',
        food_item_id: oats.id,
        food_item: oats,
        meal_type: 'breakfast',
        log_date: today,
        quantity: 50,
        unit: 'weight_g',
        grams_equivalent: 50,
        nutrients: NutritionEngine.calculate(oats, 50, 'weight_g'),
        logged_at: `${today}T08:30:00.000Z`,
        source: 'default_food',
      },
      {
        id: 'seed-log-3',
        user_id: 'user-default-1',
        food_item_id: milk.id,
        food_item: milk,
        meal_type: 'breakfast',
        log_date: today,
        quantity: 200,
        unit: 'volume_ml',
        grams_equivalent: 200,
        nutrients: NutritionEngine.calculate(milk, 200, 'volume_ml'),
        logged_at: `${today}T08:30:00.000Z`,
        source: 'default_food',
      },
      {
        id: 'seed-log-4',
        user_id: 'user-default-1',
        food_item_id: whey.id,
        food_item: whey,
        meal_type: 'snacks',
        log_date: today,
        quantity: 33,
        unit: 'weight_g',
        grams_equivalent: 33,
        nutrients: NutritionEngine.calculate(whey, 33, 'weight_g'),
        logged_at: `${today}T17:15:00.000Z`,
        source: 'default_food',
      },
    ];
  }
}

export const localStore = new LocalStoreService();
