import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { X, Check, Bookmark, Sparkles } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FoodItem, ServingUnitType } from '../../types/food';
import { MealType } from '../../types/meal';
import { useTheme } from '../../context/ThemeContext';
import { NutritionEngine } from '../../services/nutrition/engine';
import { formatQuantityWithUnit } from '../../services/nutrition/units';
import { Button } from '../common/Button';
import { Input } from '../common/Input';

interface PortionSelectorModalProps {
  visible: boolean;
  food: FoodItem | null;
  initialMealType?: MealType;
  onClose: () => void;
  onLog: (
    food: FoodItem,
    quantity: number,
    unit: ServingUnitType,
    mealType: MealType
  ) => void;
  onSaveAsDefault?: (
    food: FoodItem,
    quantity: number,
    unit: ServingUnitType
  ) => void;
}

export const PortionSelectorModal: React.FC<PortionSelectorModalProps> = ({
  visible,
  food,
  initialMealType = 'breakfast',
  onClose,
  onLog,
  onSaveAsDefault,
}) => {
  const { colors, isDark } = useTheme();

  const [quantity, setQuantity] = useState<number>(food?.standard_portion_grams || 100);
  const [selectedUnit, setSelectedUnit] = useState<ServingUnitType>(
    food?.default_display_unit || 'weight_g'
  );
  const [selectedMeal, setSelectedMeal] = useState<MealType>(initialMealType);
  const [quantityInput, setQuantityInput] = useState<string>('100');

  // Sync state when food changes
  React.useEffect(() => {
    if (food) {
      const initQty =
        food.default_display_unit === 'piece'
          ? 1
          : food.default_display_unit === 'volume_ml'
          ? 200
          : food.standard_portion_grams;
      setQuantity(initQty);
      setQuantityInput(initQty.toString());
      setSelectedUnit(food.default_display_unit);
    }
  }, [food]);

  if (!food) return null;

  // Real-time recalculation of nutrition values!
  const nutrients = NutritionEngine.calculate(food, quantity, selectedUnit);

  const handleQuantityTextChange = (text: string) => {
    setQuantityInput(text);
    const parsed = parseFloat(text);
    if (!isNaN(parsed) && parsed > 0) {
      setQuantity(parsed);
    }
  };

  const handleQuickQtySelect = (qty: number) => {
    setQuantity(qty);
    setQuantityInput(qty.toString());
  };

  const handleConfirmLog = () => {
    onLog(food, quantity, selectedUnit, selectedMeal);
    onClose();
  };

  const handleSaveDefault = () => {
    onSaveAsDefault?.(food, quantity, selectedUnit);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: isDark ? '#181033' : '#FFFFFF',
              borderColor: colors.glassBorder,
            },
          ]}
        >
          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.foodBrief}>
              <Image source={{ uri: food.image_url }} style={styles.foodThumb} />
              <View>
                <Text style={[styles.foodName, { color: colors.text }]}>{food.name}</Text>
                <Text style={[styles.prepBadge, { color: colors.neonMint }]}>
                  {food.preparation_state.toUpperCase()} • {food.source_attribution}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.surfaceVariant }]}>
              <X size={18} color={colors.lavender} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Realtime Calculated Nutrition Display with glowing backdrop */}
            <View
              style={[
                styles.nutritionSummaryBox,
                {
                  backgroundColor: isDark ? 'rgba(38, 26, 76, 0.8)' : '#F5F2FF',
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <View style={styles.summaryRow}>
                <View style={styles.summaryItem}>
                  <Text style={[styles.macroLabel, { color: colors.lavender }]}>CALORIES</Text>
                  <Text style={[styles.calValue, { color: colors.text }]}>
                    {nutrients.calories_kcal} <Text style={{ fontSize: 13, color: colors.textMuted }}>kcal</Text>
                  </Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={[styles.macroLabel, { color: colors.protein }]}>PROTEIN</Text>
                  <Text style={[styles.macroValue, { color: colors.protein }]}>
                    {nutrients.protein_g}g
                  </Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={[styles.macroLabel, { color: colors.carbs }]}>CARBS</Text>
                  <Text style={[styles.macroValue, { color: colors.carbs }]}>
                    {nutrients.carbs_g}g
                  </Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={[styles.macroLabel, { color: colors.fat }]}>FAT</Text>
                  <Text style={[styles.macroValue, { color: colors.fat }]}>
                    {nutrients.fat_g}g
                  </Text>
                </View>
              </View>
              <Text style={[styles.equivText, { color: colors.lavender }]}>
                Actual Weight: {nutrients.grams_equivalent}g | Dietary Fibre: {nutrients.fibre_g}g
              </Text>
            </View>

            {/* Serving Unit Selection */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Select Serving Unit</Text>
            <View style={styles.unitsWrap}>
              {['weight_g', 'volume_ml', 'piece', 'scoop', 'slice', 'bowl'].map((unitKey) => {
                const isSelected = selectedUnit === unitKey;
                return (
                  <TouchableOpacity
                    key={unitKey}
                    activeOpacity={0.8}
                    style={[
                      styles.unitChip,
                      {
                        backgroundColor: isSelected ? colors.primary : isDark ? 'rgba(42, 28, 84, 0.5)' : '#EDE8FD',
                        borderColor: isSelected ? colors.primaryLight : colors.border,
                      },
                    ]}
                    onPress={() => setSelectedUnit(unitKey as ServingUnitType)}
                  >
                    <Text
                      style={[
                        styles.unitChipText,
                        { color: isSelected ? '#FFFFFF' : colors.text },
                      ]}
                    >
                      {unitKey.replace('weight_', '').replace('volume_', '')}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Quantity Input */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Portion Quantity</Text>
            <View style={styles.qtyRow}>
              <Input
                value={quantityInput}
                onChangeText={handleQuantityTextChange}
                keyboardType="decimal-pad"
                style={{ flex: 1, marginRight: 10 }}
                placeholder="Enter quantity"
              />
              <View style={styles.quickStepWrap}>
                <TouchableOpacity
                  style={[styles.stepBtn, { backgroundColor: isDark ? 'rgba(42, 28, 84, 0.7)' : '#EDE8FD' }]}
                  onPress={() => handleQuickQtySelect(Math.max(1, quantity - 1))}
                >
                  <Text style={[styles.stepBtnText, { color: colors.text }]}>-1</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.stepBtn, { backgroundColor: isDark ? 'rgba(42, 28, 84, 0.7)' : '#EDE8FD' }]}
                  onPress={() => handleQuickQtySelect(quantity + 1)}
                >
                  <Text style={[styles.stepBtnText, { color: colors.text }]}>+1</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Target Meal Selection */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Log To Meal</Text>
            <View style={styles.mealPillsRow}>
              {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealType[]).map((meal) => {
                const isSelected = selectedMeal === meal;
                return (
                  <TouchableOpacity
                    key={meal}
                    activeOpacity={0.8}
                    style={[
                      styles.mealPill,
                      {
                        backgroundColor: isSelected ? colors.neonMint : isDark ? 'rgba(42, 28, 84, 0.5)' : '#EDE8FD',
                        borderColor: isSelected ? colors.neonMint : colors.border,
                      },
                    ]}
                    onPress={() => setSelectedMeal(meal)}
                  >
                    <Text
                      style={[
                        styles.mealPillText,
                        { color: isSelected ? '#100B24' : colors.text },
                      ]}
                    >
                      {meal.charAt(0).toUpperCase() + meal.slice(1)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Save as Default Food Option */}
            {onSaveAsDefault && (
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.saveDefaultRow, { borderColor: colors.primaryLight + '50' }]}
                onPress={handleSaveDefault}
              >
                <Bookmark size={18} color={colors.lavender} />
                <Text style={[styles.saveDefaultText, { color: colors.lavender }]}>
                  Save {formatQuantityWithUnit(quantity, selectedUnit)} as My Default Quantity
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.footerActions}>
            <Button
              title={`Confirm & Log ${formatQuantityWithUnit(quantity, selectedUnit)}`}
              onPress={handleConfirmLog}
              variant="accent"
              size="large"
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 6, 26, 0.8)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    paddingTop: 18,
    paddingHorizontal: 20,
    paddingBottom: 24,
    maxHeight: '85%',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  foodBrief: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  foodThumb: {
    width: 46,
    height: 46,
    borderRadius: 14,
    marginRight: 12,
  },
  foodName: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  prepBadge: {
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    marginBottom: 16,
  },
  nutritionSummaryBox: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    alignItems: 'center',
  },
  macroLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  calValue: {
    fontSize: 20,
    fontWeight: '900',
  },
  macroValue: {
    fontSize: 18,
    fontWeight: '900',
  },
  equivText: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 10,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 8,
  },
  unitsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  unitChip: {
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  unitChipText: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickStepWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginLeft: 6,
  },
  stepBtnText: {
    fontSize: 14,
    fontWeight: '900',
  },
  mealPillsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  mealPill: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    marginHorizontal: 3,
  },
  mealPillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  saveDefaultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginTop: 6,
    marginBottom: 10,
  },
  saveDefaultText: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 8,
  },
  footerActions: {
    flexDirection: 'row',
  },
});
