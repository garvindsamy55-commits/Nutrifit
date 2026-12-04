import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { Search, Filter, Bookmark, Layers, Sparkles } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useNutrition } from '../../context/NutritionContext';
import { useToast } from '../../context/ToastContext';
import { foodDatabase } from '../../services/seed/foodDatabase';
import { FoodCategory, FoodItem, PreparationState, ServingUnitType } from '../../types/food';
import { MealType } from '../../types/meal';
import { GlassScreenWrapper } from '../../components/common/GlassScreenWrapper';
import { FoodCard } from '../../components/food/FoodCard';
import { PortionSelectorModal } from '../../components/food/PortionSelectorModal';
import { Input } from '../../components/common/Input';

export const FoodDiscoveryScreen: React.FC<{ navigation: any; route: any }> = ({
  navigation,
  route,
}) => {
  const { colors, isDark } = useTheme();
  const { logSingleFood, saveDefaultFood } = useNutrition();
  const { showToast } = useToast();

  const targetMealParam: MealType = route?.params?.targetMeal || 'breakfast';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory | 'all'>('all');
  const [prepStateFilter, setPrepStateFilter] = useState<string>('all');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [portionModalVisible, setPortionModalVisible] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set(['food-egg-boiled', 'food-whey-isolate']));

  // Categories list matching user requirements: Eggs, Protein, Dairy, Rice, Oats, Soya, Fruits, Vegetables, Meat, Healthy snacks
  const categories: { id: FoodCategory | 'all'; label: string }[] = [
    { id: 'all', label: 'All Foods' },
    { id: 'eggs', label: 'Eggs' },
    { id: 'protein_supplements', label: 'Protein' },
    { id: 'dairy', label: 'Dairy' },
    { id: 'rice_grains', label: 'Rice' },
    { id: 'oats_cereals', label: 'Oats' },
    { id: 'pulses_legumes', label: 'Soya & Dal' },
    { id: 'fruits', label: 'Fruits' },
    { id: 'vegetables', label: 'Vegetables' },
    { id: 'meat_seafood', label: 'Meat' },
    { id: 'nuts_seeds', label: 'Healthy Snacks' },
  ];

  // Search and filter logic
  let filteredFoods = foodDatabase.search(searchQuery, selectedCategory);
  if (prepStateFilter !== 'all') {
    filteredFoods = filteredFoods.filter((f) => f.preparation_state === prepStateFilter);
  }

  const handleOpenPortion = (food: FoodItem) => {
    setSelectedFood(food);
    setPortionModalVisible(true);
  };

  const handleLogFood = async (
    food: FoodItem,
    qty: number,
    unit: ServingUnitType,
    meal: MealType
  ) => {
    await logSingleFood(food, qty, unit, meal, 'manual');
    showToast({
      message: `Added ${food.name} to ${meal}!`,
      type: 'success',
    });
  };

  const handleSaveDefault = async (
    food: FoodItem,
    qty: number,
    unit: ServingUnitType
  ) => {
    await saveDefaultFood({
      user_id: 'user-default-1',
      food_item_id: food.id,
      default_quantity: qty,
      default_unit: unit,
      preset_name: `${food.name} (${qty} ${unit})`,
      is_favorite: true,
    });
    showToast({
      message: `Saved ${qty} ${unit} as your default for ${food.name}!`,
      type: 'success',
    });
  };

  const toggleFavorite = (foodId: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(foodId)) next.delete(foodId);
      else next.add(foodId);
      return next;
    });
  };

  return (
    <GlassScreenWrapper>
      <SafeAreaView style={styles.safeArea}>
        {/* Top Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Discover Food</Text>
          <Text style={[styles.headerSub, { color: colors.lavender }]}>
            Verified Indian Food Composition Tables (IFCT) & USDA Database
          </Text>
        </View>

        {/* Futuristic Search Input */}
        <View style={styles.searchWrap}>
          <Input
            placeholder="Search foods (e.g. Boiled Egg, Whey Isolate, Rice, Paneer, Oats)..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            icon={<Search size={18} color={colors.lavender} />}
            style={{ marginVertical: 0 }}
          />
        </View>

        {/* Quick Access Pills for "My Daily Foods" and "My Routines" */}
        <View style={styles.shortcutsRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.shortcutBtn, { backgroundColor: colors.glassBg, borderColor: colors.neonMint + '50' }]}
            onPress={() => navigation.navigate('MyDailyFoods')}
          >
            <Bookmark size={15} color={colors.neonMint} />
            <Text style={[styles.shortcutText, { color: colors.neonMint }]}>My Daily Foods</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.shortcutBtn, { backgroundColor: colors.glassBg, borderColor: colors.primaryLight + '50' }]}
            onPress={() => navigation.navigate('MealRoutineTemplates')}
          >
            <Layers size={15} color={colors.lavender} />
            <Text style={[styles.shortcutText, { color: colors.lavender }]}>My Meal Routines</Text>
          </TouchableOpacity>
        </View>

        {/* Category Navigation Pills */}
        <View style={styles.categoriesBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  activeOpacity={0.8}
                  style={[
                    styles.catPill,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.glassBg,
                      borderColor: isSelected ? colors.primaryLight : colors.glassBorder,
                    },
                  ]}
                  onPress={() => setSelectedCategory(cat.id)}
                >
                  <Text
                    style={[
                      styles.catPillText,
                      { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Preparation State Filter (Raw vs Cooked / Boiled) */}
        <View style={styles.prepFilterRow}>
          <Text style={[styles.prepLabel, { color: colors.lavender }]}>State:</Text>
          {['all', 'raw', 'cooked', 'boiled', 'grilled'].map((state) => {
            const isSelected = prepStateFilter === state;
            return (
              <TouchableOpacity
                key={state}
                onPress={() => setPrepStateFilter(state)}
                style={[
                  styles.stateChip,
                  {
                    backgroundColor: isSelected ? colors.neonMint : 'transparent',
                    borderColor: isSelected ? colors.neonMint : colors.glassBorder,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '800',
                    color: isSelected ? '#100B24' : colors.textSecondary,
                    textTransform: 'capitalize',
                  }}
                >
                  {state}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Foods FlatList */}
        <FlatList
          data={filteredFoods}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <FoodCard
              food={item}
              onPress={() => handleOpenPortion(item)}
              onQuickAdd={() => handleOpenPortion(item)}
              isFavorite={favoriteIds.has(item.id)}
              onToggleFavorite={() => toggleFavorite(item.id)}
            />
          )}
          contentContainerStyle={{ paddingBottom: 110 }}
          showsVerticalScrollIndicator={false}
        />

        {/* Portion Selector Modal */}
        <PortionSelectorModal
          visible={portionModalVisible}
          food={selectedFood}
          initialMealType={targetMealParam}
          onClose={() => setPortionModalVisible(false)}
          onLog={handleLogFood}
          onSaveAsDefault={handleSaveDefault}
        />
      </SafeAreaView>
    </GlassScreenWrapper>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  headerSub: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  searchWrap: {
    paddingHorizontal: 16,
    marginVertical: 8,
  },
  shortcutsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  shortcutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginRight: 8,
  },
  shortcutText: {
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 6,
  },
  categoriesBar: {
    marginVertical: 4,
  },
  catPill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginRight: 8,
  },
  catPillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  prepFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginVertical: 6,
  },
  prepLabel: {
    fontSize: 12,
    fontWeight: '800',
    marginRight: 8,
  },
  stateChip: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 6,
  },
});
