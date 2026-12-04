import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { FoodItem, ServingUnitType, UserDefaultFoodQuantity } from '../types/food';
import { FoodLogEntry, MealGroup, MealType, WaterLogEntry } from '../types/meal';
import { CalculatedNutrients, DailyNutritionSummary } from '../types/nutrition';
import { MealRoutineTemplate } from '../types/template';
import { NutritionGoals, WeightRecord } from '../types/user';
import { localStore } from '../services/db/localStore';
import { NutritionEngine } from '../services/nutrition/engine';
import { useAuth } from './AuthContext';

interface NutritionContextType {
  selectedDate: string; // YYYY-MM-DD
  setSelectedDate: (date: string) => void;
  goals: NutritionGoals | null;
  summary: DailyNutritionSummary;
  mealGroups: MealGroup[];
  todayWaterTotal: number;
  waterLogs: WaterLogEntry[];
  defaultFoods: UserDefaultFoodQuantity[];
  mealTemplates: MealRoutineTemplate[];
  weightHistory: WeightRecord[];
  isLoading: boolean;
  
  // Actions
  addWater: (amountMl: number) => Promise<void>;
  logSingleFood: (
    food: FoodItem,
    quantity: number,
    unit: ServingUnitType,
    mealType: MealType,
    source?: FoodLogEntry['source'],
    notes?: string
  ) => Promise<FoodLogEntry>;
  logDefaultFoodQuick: (defaultFood: UserDefaultFoodQuantity, mealType: MealType) => Promise<FoodLogEntry>;
  logMealRoutineTemplate: (template: MealRoutineTemplate) => Promise<FoodLogEntry[]>;
  deleteFoodLog: (id: string) => Promise<void>;
  saveDefaultFood: (item: Omit<UserDefaultFoodQuantity, 'id' | 'created_at' | 'updated_at'> & { id?: string }) => Promise<void>;
  deleteDefaultFood: (id: string) => Promise<void>;
  saveMealTemplate: (template: MealRoutineTemplate) => Promise<void>;
  deleteMealTemplate: (id: string) => Promise<void>;
  updateGoals: (newGoals: Partial<NutritionGoals>) => Promise<void>;
  recordWeight: (weightKg: number) => Promise<void>;
  refreshAll: () => Promise<void>;
}

const NutritionContext = createContext<NutritionContextType | undefined>(undefined);

export const NutritionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [goals, setGoals] = useState<NutritionGoals | null>(null);
  const [dailyLogs, setDailyLogs] = useState<FoodLogEntry[]>([]);
  const [waterLogs, setWaterLogs] = useState<WaterLogEntry[]>([]);
  const [defaultFoods, setDefaultFoods] = useState<UserDefaultFoodQuantity[]>([]);
  const [mealTemplates, setMealTemplates] = useState<MealRoutineTemplate[]>([]);
  const [weightHistory, setWeightHistory] = useState<WeightRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [fetchedGoals, logs, water, defaults, templates, weights] = await Promise.all([
        localStore.getGoals(),
        localStore.getFoodLogsByDate(selectedDate),
        localStore.getWaterLogsByDate(selectedDate),
        localStore.getDefaultFoods(),
        localStore.getMealTemplates(),
        localStore.getWeightHistory(),
      ]);

      setGoals(fetchedGoals);
      setDailyLogs(logs);
      setWaterLogs(water);
      setDefaultFoods(defaults);
      setMealTemplates(templates);
      setWeightHistory(weights);
    } catch (err) {
      console.error('Error loading nutrition state', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Compute Meal Groups (Breakfast, Lunch, Snacks, Dinner)
  const mealGroups: MealGroup[] = ['breakfast', 'lunch', 'snacks', 'dinner'].map((type) => {
    const mealType = type as MealType;
    const items = dailyLogs.filter((l) => l.meal_type === mealType);
    const nutrientTotals = NutritionEngine.aggregate(items.map((i) => i.nutrients));

    const titles: Record<MealType, { title: string; icon: string }> = {
      breakfast: { title: 'Breakfast', icon: 'sunrise' },
      lunch: { title: 'Lunch', icon: 'sun' },
      snacks: { title: 'Evening Snacks', icon: 'coffee' },
      dinner: { title: 'Dinner', icon: 'moon' },
    };

    return {
      meal_type: mealType,
      title: titles[mealType].title,
      icon: titles[mealType].icon,
      items,
      total_calories: nutrientTotals.calories_kcal,
      total_protein_g: nutrientTotals.protein_g,
      total_carbs_g: nutrientTotals.carbs_g,
      total_fat_g: nutrientTotals.fat_g,
      total_fibre_g: nutrientTotals.fibre_g,
    };
  });

  // Daily Totals & Remaining
  const totalNutrients = NutritionEngine.aggregate(dailyLogs.map((l) => l.nutrients));
  const todayWaterTotal = waterLogs.reduce((sum, w) => sum + w.amount_ml, 0);

  const targetCal = goals?.daily_calories || 2400;
  const targetPro = goals?.protein_g || 140;
  const targetCarb = goals?.carbs_g || 250;
  const targetFat = goals?.fat_g || 65;
  const targetFib = goals?.fibre_g || 30;
  const targetWat = goals?.water_ml || 2500;

  const summary: DailyNutritionSummary = {
    consumed_calories: totalNutrients.calories_kcal,
    target_calories: targetCal,
    remaining_calories: Math.max(0, targetCal - totalNutrients.calories_kcal),
    consumed_protein_g: totalNutrients.protein_g,
    target_protein_g: targetPro,
    consumed_carbs_g: totalNutrients.carbs_g,
    target_carbs_g: targetCarb,
    consumed_fat_g: totalNutrients.fat_g,
    target_fat_g: targetFat,
    consumed_fibre_g: totalNutrients.fibre_g,
    target_fibre_g: targetFib,
    consumed_water_ml: todayWaterTotal,
    target_water_ml: targetWat,
  };

  // Add water
  const addWater = async (amountMl: number) => {
    const entry = await localStore.logWater(selectedDate, amountMl, user?.id || 'guest-user');
    setWaterLogs((prev) => [...prev, entry]);
  };

  // Log single food item
  const logSingleFood = async (
    food: FoodItem,
    quantity: number,
    unit: ServingUnitType,
    mealType: MealType,
    source: FoodLogEntry['source'] = 'manual',
    notes?: string
  ): Promise<FoodLogEntry> => {
    const nutrients: CalculatedNutrients = NutritionEngine.calculate(food, quantity, unit);

    const newLog = await localStore.logFood({
      user_id: user?.id || 'guest-user',
      food_item_id: food.id,
      food_item: food,
      meal_type: mealType,
      log_date: selectedDate,
      quantity,
      unit,
      grams_equivalent: nutrients.grams_equivalent,
      nutrients,
      source,
      notes,
    });

    setDailyLogs((prev) => [...prev, newLog]);
    return newLog;
  };

  // 1-TAP QUICK LOG DEFAULT FOOD ("My Daily Foods")
  const logDefaultFoodQuick = async (
    defaultFood: UserDefaultFoodQuantity,
    mealType: MealType
  ): Promise<FoodLogEntry> => {
    if (!defaultFood.food_item) {
      throw new Error('Food item details missing');
    }

    return await logSingleFood(
      defaultFood.food_item,
      defaultFood.default_quantity,
      defaultFood.default_unit,
      mealType,
      'default_food',
      defaultFood.preset_name
    );
  };

  // 1-TAP QUICK LOG MEAL ROUTINE TEMPLATE ("My Meal Routine")
  const logMealRoutineTemplate = async (
    template: MealRoutineTemplate
  ): Promise<FoodLogEntry[]> => {
    const loggedItems: FoodLogEntry[] = [];

    for (const item of template.items) {
      if (item.food_item) {
        const logged = await logSingleFood(
          item.food_item,
          item.quantity,
          item.unit,
          template.meal_type,
          'meal_routine',
          template.name
        );
        loggedItems.push(logged);
      }
    }

    return loggedItems;
  };

  // Delete food log
  const deleteFoodLog = async (id: string) => {
    await localStore.deleteFoodLog(id);
    setDailyLogs((prev) => prev.filter((l) => l.id !== id));
  };

  // Manage Default Foods
  const saveDefaultFood = async (
    item: Omit<UserDefaultFoodQuantity, 'id' | 'created_at' | 'updated_at'> & { id?: string }
  ) => {
    await localStore.saveOrUpdateDefaultFood(item);
    const updated = await localStore.getDefaultFoods();
    setDefaultFoods(updated);
  };

  const deleteDefaultFood = async (id: string) => {
    await localStore.deleteDefaultFood(id);
    setDefaultFoods((prev) => prev.filter((d) => d.id !== id));
  };

  // Manage Meal Templates
  const saveMealTemplate = async (template: MealRoutineTemplate) => {
    await localStore.saveOrUpdateMealTemplate(template);
    const updated = await localStore.getMealTemplates();
    setMealTemplates(updated);
  };

  const deleteMealTemplate = async (id: string) => {
    await localStore.deleteMealTemplate(id);
    setMealTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  // Update Nutrition Goals
  const updateGoals = async (newGoals: Partial<NutritionGoals>) => {
    if (!goals) return;
    const updated: NutritionGoals = {
      ...goals,
      ...newGoals,
      is_customized: true,
      updated_at: new Date().toISOString(),
    };
    await localStore.saveGoals(updated);
    setGoals(updated);
  };

  // Record Weight
  const recordWeight = async (weightKg: number) => {
    await localStore.addWeightRecord(weightKg, selectedDate, user?.id || 'guest-user');
    const updated = await localStore.getWeightHistory();
    setWeightHistory(updated);
  };

  return (
    <NutritionContext.Provider
      value={{
        selectedDate,
        setSelectedDate,
        goals,
        summary,
        mealGroups,
        todayWaterTotal,
        waterLogs,
        defaultFoods,
        mealTemplates,
        weightHistory,
        isLoading,
        addWater,
        logSingleFood,
        logDefaultFoodQuick,
        logMealRoutineTemplate,
        deleteFoodLog,
        saveDefaultFood,
        deleteDefaultFood,
        saveMealTemplate,
        deleteMealTemplate,
        updateGoals,
        recordWeight,
        refreshAll: loadData,
      }}
    >
      {children}
    </NutritionContext.Provider>
  );
};

export const useNutrition = (): NutritionContextType => {
  const context = useContext(NutritionContext);
  if (!context) {
    throw new Error('useNutrition must be used within a NutritionProvider');
  }
  return context;
};
