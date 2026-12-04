import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Plus, CheckCircle, Sunrise, Sun, Coffee, Moon, Layers, Zap } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useNutrition } from '../../context/NutritionContext';
import { useToast } from '../../context/ToastContext';
import { foodDatabase } from '../../services/seed/foodDatabase';
import { NutritionEngine } from '../../services/nutrition/engine';
import { formatQuantityWithUnit } from '../../services/nutrition/units';
import { MealRoutineTemplate } from '../../types/template';
import { GlassScreenWrapper } from '../../components/common/GlassScreenWrapper';
import { GlassCard } from '../../components/common/GlassCard';
import { Button } from '../../components/common/Button';

export const MealRoutineTemplatesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, isDark } = useTheme();
  const { mealTemplates, logMealRoutineTemplate } = useNutrition();
  const { showToast } = useToast();

  const handleLogRoutine = async (template: MealRoutineTemplate) => {
    try {
      const logged = await logMealRoutineTemplate(template);
      showToast({
        message: `Logged complete "${template.name}" with ${logged.length} items!`,
        type: 'success',
      });
    } catch (err) {
      console.error(err);
    }
  };

  const getMealHeaderColor = (type: string) => {
    switch (type) {
      case 'breakfast':
        return '#FFC253';
      case 'lunch':
        return '#83F5C5';
      case 'snacks':
        return '#B8A1FF';
      case 'dinner':
        return '#70A6FF';
      default:
        return colors.neonMint;
    }
  };

  return (
    <GlassScreenWrapper>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={[styles.badgeIcon, { backgroundColor: colors.primary + '35' }]}>
                <Layers size={20} color={colors.lavender} />
              </View>
              <Text style={[styles.title, { color: colors.text }]}>MY MEAL ROUTINES</Text>
            </View>
            <Text style={[styles.subtitle, { color: colors.lavender }]}>
              Recurring meal templates configured once for 1-tap logging. Nutrients and portions are calculated automatically!
            </Text>
          </View>

          {/* Templates List */}
          <View style={styles.list}>
            {mealTemplates.map((template) => {
              const itemNutrients = template.items.map((item) => {
                const food = item.food_item || foodDatabase.getFoodById(item.food_item_id);
                if (!food) return null;
                return NutritionEngine.calculate(food, item.quantity, item.unit);
              }).filter(Boolean) as any[];

              const mealTotal = NutritionEngine.aggregate(itemNutrients);
              const headerColor = getMealHeaderColor(template.meal_type);

              return (
                <GlassCard key={template.id} style={styles.templateCard} variant="normal">
                  <View style={styles.cardHeader}>
                    <View>
                      <Text style={[styles.templateName, { color: colors.text }]}>
                        {template.name}
                      </Text>
                      <Text style={[styles.mealTypeBadge, { color: headerColor }]}>
                        {template.meal_type.toUpperCase()} ROUTINE
                      </Text>
                    </View>

                    <View style={[styles.calBadge, { backgroundColor: isDark ? 'rgba(38, 25, 78, 0.8)' : '#EDE8FD', borderColor: colors.glassBorder }]}>
                      <Text style={[styles.calBadgeText, { color: colors.text }]}>
                        {mealTotal.calories_kcal} kcal
                      </Text>
                    </View>
                  </View>

                  {template.description && (
                    <Text style={[styles.desc, { color: colors.lavender }]}>
                      {template.description}
                    </Text>
                  )}

                  {/* Macro breakdown line */}
                  <View style={styles.macrosRow}>
                    <Text style={[styles.macroPill, { color: colors.protein }]}>
                      {mealTotal.protein_g}g Protein
                    </Text>
                    <Text style={[styles.macroPill, { color: colors.carbs }]}>
                      • {mealTotal.carbs_g}g Carbs
                    </Text>
                    <Text style={[styles.macroPill, { color: colors.fat }]}>
                      • {mealTotal.fat_g}g Fat
                    </Text>
                    <Text style={[styles.macroPill, { color: colors.fibre }]}>
                      • {mealTotal.fibre_g}g Fibre
                    </Text>
                  </View>

                  {/* Items in template */}
                  <View style={[styles.itemsBox, { backgroundColor: isDark ? 'rgba(23, 15, 50, 0.6)' : '#F5F2FF', borderColor: colors.glassBorder }]}>
                    {template.items.map((item, idx) => {
                      const food = item.food_item || foodDatabase.getFoodById(item.food_item_id);
                      if (!food) return null;
                      const calculated = NutritionEngine.calculate(food, item.quantity, item.unit);

                      return (
                        <View key={idx} style={styles.foodItemRow}>
                          <Text style={[styles.foodItemText, { color: colors.text }]}>
                            • {formatQuantityWithUnit(item.quantity, item.unit)} {food.name}
                          </Text>
                          <Text style={[styles.foodItemCal, { color: colors.lavender }]}>
                            {calculated.calories_kcal} kcal
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  {/* 1-Tap Log Entire Meal Routine */}
                  <TouchableOpacity
                    activeOpacity={0.84}
                    style={[styles.logEntireBtn, { backgroundColor: colors.neonMint, shadowColor: colors.neonMint }]}
                    onPress={() => handleLogRoutine(template)}
                  >
                    <Zap size={15} color="#100B24" style={{ marginRight: 6 }} />
                    <Text style={styles.logEntireBtnText}>
                      Log Entire {template.name}
                    </Text>
                  </TouchableOpacity>
                </GlassCard>
              );
            })}
          </View>

          <View style={{ height: 110 }} />
        </ScrollView>
      </SafeAreaView>
    </GlassScreenWrapper>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
    lineHeight: 18,
  },
  list: {
    paddingHorizontal: 16,
    marginTop: 10,
  },
  templateCard: {
    marginVertical: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  templateName: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  mealTypeBadge: {
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
    letterSpacing: 0.5,
  },
  calBadge: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  calBadgeText: {
    fontSize: 13,
    fontWeight: '800',
  },
  desc: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 6,
  },
  macrosRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  macroPill: {
    fontSize: 12,
    fontWeight: '800',
    marginRight: 6,
  },
  itemsBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginTop: 4,
  },
  foodItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 3,
  },
  foodItemText: {
    fontSize: 13,
    fontWeight: '700',
  },
  foodItemCal: {
    fontSize: 12,
    fontWeight: '600',
  },
  logEntireBtn: {
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  logEntireBtnText: {
    color: '#100B24',
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 0.2,
  },
});
