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
import {
  X,
  CheckCircle,
  AlertTriangle,
  HelpCircle,
  Sparkles,
  Search,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { DetectedFoodCandidate, FoodRecognitionResult } from '../../types/ai';
import { MealType } from '../../types/meal';
import { useTheme } from '../../context/ThemeContext';
import { foodDatabase } from '../../services/seed/foodDatabase';
import { NutritionEngine } from '../../services/nutrition/engine';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';

interface FoodScanResultModalProps {
  visible: boolean;
  result: FoodRecognitionResult | null;
  imageUri?: string | null;
  onClose: () => void;
  onConfirmLog: (
    items: {
      food: any;
      quantity: number;
      unit: any;
      mealType: MealType;
    }[]
  ) => void;
  onFallbackSearch: () => void;
}

export const FoodScanResultModal: React.FC<FoodScanResultModalProps> = ({
  visible,
  result,
  imageUri,
  onClose,
  onConfirmLog,
  onFallbackSearch,
}) => {
  const { colors, isDark } = useTheme();

  const [items, setItems] = useState<DetectedFoodCandidate[]>([]);
  const [selectedMeal, setSelectedMeal] = useState<MealType>('breakfast');

  React.useEffect(() => {
    if (result?.detected_items) {
      setItems(result.detected_items);
    }
  }, [result]);

  if (!result || items.length === 0) return null;

  const handleWeightChange = (index: number, newWeight: number) => {
    if (newWeight <= 0) return;
    const updated = [...items];
    const item = updated[index];
    item.estimated_weight_g = newWeight;

    const matched = item.matched_database_food_id
      ? foodDatabase.getFoodById(item.matched_database_food_id)
      : foodDatabase.search(item.food_name)[0];

    if (matched) {
      const recalc = NutritionEngine.calculate(matched, newWeight, 'weight_g');
      item.estimated_nutrients = {
        calories_kcal: recalc.calories_kcal,
        protein_g: recalc.protein_g,
        carbs_g: recalc.carbs_g,
        fat_g: recalc.fat_g,
        fibre_g: recalc.fibre_g,
        sugar_g: recalc.sugar_g,
      };
    }
    setItems(updated);
  };

  const handleConfirm = () => {
    const formatted = items.map((item) => {
      const food =
        (item.matched_database_food_id &&
          foodDatabase.getFoodById(item.matched_database_food_id)) ||
        foodDatabase.search(item.food_name)[0] ||
        foodDatabase.getAllFoods()[0];

      return {
        food,
        quantity: item.estimated_weight_g,
        unit: 'weight_g' as const,
        mealType: selectedMeal,
      };
    });

    onConfirmLog(formatted);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: isDark ? '#160E30' : '#FFFFFF', borderColor: colors.glassBorder }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.titleWrap}>
              <View style={[styles.sparkleWrap, { backgroundColor: colors.neonMint + '25' }]}>
                <Sparkles size={18} color={colors.neonMint} />
              </View>
              <Text style={[styles.title, { color: colors.text }]}>AI Recognition Analysis</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.surfaceVariant }]}>
              <X size={18} color={colors.lavender} />
            </TouchableOpacity>
          </View>

          {/* Verification Banner */}
          <View
            style={[
              styles.noticeBanner,
              { backgroundColor: 'rgba(131, 245, 197, 0.12)', borderColor: 'rgba(131, 245, 197, 0.3)' },
            ]}
          >
            <AlertTriangle size={16} color={colors.neonMint} style={{ marginRight: 8 }} />
            <Text style={[styles.noticeText, { color: colors.text }]}>
              Verify the detected foods & edible portion weights below before logging.
            </Text>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Captured Meal Photo Preview if available */}
            {imageUri && (
              <View style={[styles.imageWrap, { borderColor: colors.glassBorder }]}>
                <Image source={{ uri: imageUri }} style={styles.imagePreview} resizeMode="cover" />
              </View>
            )}

            {/* Detected Food Items List */}
            {items.map((item, index) => {
              const confidencePercent = Math.round(item.confidence * 100);

              return (
                <View
                  key={index}
                  style={[
                    styles.itemCard,
                    {
                      backgroundColor: isDark ? 'rgba(38, 25, 78, 0.8)' : '#F5F2FF',
                      borderColor: colors.glassBorder,
                    },
                  ]}
                >
                  <View style={styles.itemHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.foodName, { color: colors.text }]}>
                        {item.food_name}
                      </Text>
                      <View style={styles.badgeRow}>
                        <View style={[styles.statePill, { backgroundColor: 'rgba(131, 245, 197, 0.15)', borderColor: 'rgba(131, 245, 197, 0.4)' }]}>
                          <Text style={[styles.statePillText, { color: colors.neonMint }]}>
                            {item.food_state.toUpperCase()}
                          </Text>
                        </View>
                        <View style={[styles.statePill, { backgroundColor: 'rgba(121, 85, 232, 0.2)', borderColor: 'rgba(184, 161, 255, 0.4)', marginLeft: 6 }]}>
                          <Text style={[styles.statePillText, { color: colors.lavender }]}>
                            {confidencePercent}% AI Match
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  {/* Visual reference / cues */}
                  {item.reference_object_detected && (
                    <Text style={[styles.referenceText, { color: colors.lavender }]}>
                      Calibrated Reference: {item.reference_object_detected}
                    </Text>
                  )}

                  {/* Portion Slider / Stepper */}
                  <View style={styles.portionSection}>
                    <Text style={[styles.portionLabel, { color: colors.textSecondary }]}>
                      Estimated Weight:{' '}
                      <Text style={{ fontWeight: '900', color: colors.text }}>
                        {item.estimated_weight_g} g
                      </Text>
                    </Text>

                    <View style={styles.stepperWrap}>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        style={[styles.stepBtn, { backgroundColor: isDark ? 'rgba(54, 36, 105, 0.8)' : '#E8E2FC' }]}
                        onPress={() =>
                          handleWeightChange(index, Math.max(10, item.estimated_weight_g - 25))
                        }
                      >
                        <Text style={[styles.stepBtnText, { color: colors.text }]}>-25g</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.7}
                        style={[styles.stepBtn, { backgroundColor: isDark ? 'rgba(54, 36, 105, 0.8)' : '#E8E2FC' }]}
                        onPress={() => handleWeightChange(index, item.estimated_weight_g + 25)}
                      >
                        <Text style={[styles.stepBtnText, { color: colors.text }]}>+25g</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Calculated Nutrients */}
                  <View style={styles.nutrientsGrid}>
                    <View style={styles.nutrientPill}>
                      <Text style={[styles.nutVal, { color: colors.text }]}>
                        {item.estimated_nutrients.calories_kcal}
                      </Text>
                      <Text style={[styles.nutUnit, { color: colors.textMuted }]}>kcal</Text>
                    </View>
                    <View style={styles.nutrientPill}>
                      <Text style={[styles.nutVal, { color: colors.protein }]}>
                        {item.estimated_nutrients.protein_g}g
                      </Text>
                      <Text style={[styles.nutUnit, { color: colors.textMuted }]}>protein</Text>
                    </View>
                    <View style={styles.nutrientPill}>
                      <Text style={[styles.nutVal, { color: colors.carbs }]}>
                        {item.estimated_nutrients.carbs_g}g
                      </Text>
                      <Text style={[styles.nutUnit, { color: colors.textMuted }]}>carbs</Text>
                    </View>
                    <View style={styles.nutrientPill}>
                      <Text style={[styles.nutVal, { color: colors.fat }]}>
                        {item.estimated_nutrients.fat_g}g
                      </Text>
                      <Text style={[styles.nutUnit, { color: colors.textMuted }]}>fat</Text>
                    </View>
                  </View>
                </View>
              );
            })}

            {/* Meal Type Selection */}
            <Text style={[styles.sectionHeading, { color: colors.text }]}>Confirm Meal</Text>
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
                        backgroundColor: isSelected ? colors.neonMint : isDark ? 'rgba(42, 28, 84, 0.6)' : '#EDE8FD',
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

            {/* Manual fallback button */}
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.fallbackBtn, { borderColor: colors.primaryLight + '50' }]}
              onPress={() => {
                onClose();
                onFallbackSearch();
              }}
            >
              <Search size={16} color={colors.lavender} />
              <Text style={[styles.fallbackText, { color: colors.lavender }]}>
                Not accurate? Search food database manually
              </Text>
            </TouchableOpacity>
          </ScrollView>

          {/* Action Button */}
          <View style={styles.footer}>
            <Button
              title="Confirm & Log Food"
              variant="accent"
              size="large"
              onPress={handleConfirm}
              style={{ width: '100%' }}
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
    backgroundColor: 'rgba(10, 6, 26, 0.85)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderTopWidth: 1,
    paddingTop: 18,
    paddingHorizontal: 20,
    paddingBottom: 24,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sparkleWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  noticeText: {
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  content: {
    marginBottom: 16,
  },
  imageWrap: {
    height: 140,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  itemCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  foodName: {
    fontSize: 17,
    fontWeight: '900',
    marginBottom: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statePill: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  statePillText: {
    fontSize: 10,
    fontWeight: '800',
  },
  referenceText: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  portionSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(184, 161, 255, 0.12)',
  },
  portionLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  stepperWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginLeft: 6,
  },
  stepBtnText: {
    fontSize: 12,
    fontWeight: '900',
  },
  nutrientsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  nutrientPill: {
    alignItems: 'center',
    flex: 1,
  },
  nutVal: {
    fontSize: 15,
    fontWeight: '900',
  },
  nutUnit: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 1,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 10,
    marginBottom: 8,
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
    marginHorizontal: 3,
  },
  mealPillText: {
    fontSize: 12,
    fontWeight: '900',
  },
  fallbackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginBottom: 10,
  },
  fallbackText: {
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 8,
  },
  footer: {
    paddingTop: 8,
  },
});
