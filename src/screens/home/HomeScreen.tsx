import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Calendar,
  Sparkles,
  Bookmark,
  Layers,
  Moon,
  Sun,
  Bell,
  Clock,
  Droplet,
  Zap,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useNutrition } from '../../context/NutritionContext';
import { useToast } from '../../context/ToastContext';
import { GlassScreenWrapper } from '../../components/common/GlassScreenWrapper';
import { GlowingNutritionOrb } from '../../components/nutrition/GlowingNutritionOrb';
import { MacroCard } from '../../components/nutrition/MacroCard';
import { HydrationCard } from '../../components/nutrition/HydrationCard';
import { DefaultFoodBadge } from '../../components/food/DefaultFoodBadge';
import { MealCard } from '../../components/food/MealCard';
import { FloatingIndicator } from '../../components/common/FloatingIndicator';
import { PortionSelectorModal } from '../../components/food/PortionSelectorModal';
import { FoodItem } from '../../types/food';
import { MealType } from '../../types/meal';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { colors, isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const {
    selectedDate,
    setSelectedDate,
    summary,
    mealGroups,
    defaultFoods,
    mealTemplates,
    logDefaultFoodQuick,
    logMealRoutineTemplate,
    deleteFoodLog,
    addWater,
  } = useNutrition();
  const { showToast } = useToast();

  const [portionModalVisible, setPortionModalVisible] = useState(false);
  const [selectedFoodForPortion, setSelectedFoodForPortion] = useState<FoodItem | null>(null);
  const [targetMealForPortion, setTargetMealForPortion] = useState<MealType>('breakfast');

  // Dynamic Greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  // Format date display
  const formatDateTitle = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    if (dateStr === today) return 'Today';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' });
  };

  const shiftDate = (days: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  // 1-Tap Quick Log Default Food
  const handleQuickLogDefault = async (item: any) => {
    try {
      const logged = await logDefaultFoodQuick(item, 'breakfast');
      showToast({
        message: `Logged ${item.preset_name || item.food_item.name} in 1-tap!`,
        type: 'success',
        actionLabel: 'UNDO',
        onAction: () => deleteFoodLog(logged.id),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenPortionModal = (mealType: MealType) => {
    setTargetMealForPortion(mealType);
    navigation.navigate('FoodTab', { screen: 'FoodDiscovery', params: { targetMeal: mealType } });
  };

  return (
    <GlassScreenWrapper>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Top Bar: Greeting, Avatar, Notification Dot & Theme Toggle */}
          <View style={styles.topHeader}>
            <View style={styles.headerLeft}>
              <View style={[styles.avatarGlowWrap, { borderColor: colors.primary }]}>
                <View style={[styles.avatarCircle, { backgroundColor: colors.primary }]}>
                  <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'G'}</Text>
                </View>
              </View>

              <View style={styles.greetingTextWrap}>
                <Text style={[styles.greetingSub, { color: colors.lavender }]}>
                  {getGreeting()} ✨
                </Text>
                <Text style={[styles.userName, { color: colors.text }]}>
                  {user?.name || 'Garvit Sharma'}
                </Text>
              </View>
            </View>

            <View style={styles.headerRight}>
              {/* Notification Pill with Active Indicator */}
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.headerIconBtn, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}
                onPress={() => showToast({ message: 'All targets on track for today! 🎯', type: 'info' })}
              >
                <Bell size={18} color={colors.lavender} />
                <View style={[styles.activeDot, { backgroundColor: colors.neonMint }]} />
              </TouchableOpacity>

              {/* Theme Toggle */}
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.headerIconBtn, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder, marginLeft: 8 }]}
                onPress={toggleTheme}
              >
                {isDark ? <Sun size={18} color="#FFC253" /> : <Moon size={18} color={colors.primary} />}
              </TouchableOpacity>
            </View>
          </View>

          {/* Date Selector Glass Ribbon */}
          <View style={[styles.dateSelector, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
            <TouchableOpacity onPress={() => shiftDate(-1)} style={styles.dateArrow}>
              <ChevronLeft size={20} color={colors.lavender} />
            </TouchableOpacity>

            <View style={styles.dateCenter}>
              <Calendar size={15} color={colors.lavender} style={{ marginRight: 6 }} />
              <Text style={[styles.dateText, { color: colors.text }]}>
                {formatDateTitle(selectedDate)}
              </Text>
            </View>

            <TouchableOpacity onPress={() => shiftDate(1)} style={styles.dateArrow}>
              <ChevronRight size={20} color={colors.lavender} />
            </TouchableOpacity>
          </View>

          {/* Floating Context Ribbon: Streak & Target Status */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.statusRibbon}
            contentContainerStyle={{ paddingHorizontal: 16 }}
          >
            <FloatingIndicator
              icon={<Zap size={13} color="#FFC253" />}
              label="Streak"
              value="5 Days"
              color="#FFC253"
              style={{ marginRight: 8 }}
            />
            <FloatingIndicator
              icon={<Flame size={13} color={colors.neonMint} />}
              label="Target"
              value={`${summary.target_calories} kcal`}
              color={colors.neonMint}
              style={{ marginRight: 8 }}
            />
            <FloatingIndicator
              icon={<Droplet size={13} color={colors.water} />}
              label="Water"
              value={`${summary.consumed_water_ml} ml`}
              color={colors.water}
              style={{ marginRight: 8 }}
            />
            <FloatingIndicator
              icon={<Clock size={13} color={colors.lavender} />}
              label="Next"
              value="Lunch"
              color={colors.lavender}
            />
          </ScrollView>

          {/* Hero Section: Glowing Circular Nutrition Visualization */}
          <GlowingNutritionOrb
            consumedCalories={summary.consumed_calories}
            targetCalories={summary.target_calories}
            remainingCalories={summary.remaining_calories}
            proteinG={summary.consumed_protein_g}
            carbsG={summary.consumed_carbs_g}
            fatG={summary.consumed_fat_g}
            fibreG={summary.consumed_fibre_g}
            size={230}
          />

          {/* Translucent Glass Macro Progress Cards */}
          <View style={styles.macroGrid}>
            <MacroCard
              name="Protein"
              consumed={summary.consumed_protein_g}
              target={summary.target_protein_g}
            />
            <MacroCard
              name="Carbs"
              consumed={summary.consumed_carbs_g}
              target={summary.target_carbs_g}
            />
            <MacroCard
              name="Fat"
              consumed={summary.consumed_fat_g}
              target={summary.target_fat_g}
            />
            <MacroCard
              name="Fibre"
              consumed={summary.consumed_fibre_g}
              target={summary.target_fibre_g}
            />
          </View>

          {/* Hydration Command Section */}
          <View style={styles.hydrationContainer}>
            <HydrationCard
              consumedMl={summary.consumed_water_ml}
              targetMl={summary.target_water_ml}
              onAddWater={addWater}
            />
          </View>

          {/* 1-Tap "My Daily Foods" Quick Add Glass Carousel */}
          <View style={styles.sectionTitleRow}>
            <View style={styles.sectionTitleWithIcon}>
              <Bookmark size={18} color={colors.neonMint} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>My Daily Foods (1-Tap)</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('MyDailyFoods')}>
              <Text style={[styles.seeAllText, { color: colors.lavender }]}>Manage</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.dailyFoodsScroll}
            contentContainerStyle={{ paddingLeft: 16, paddingRight: 6 }}
          >
            {defaultFoods.map((item) => (
              <DefaultFoodBadge
                key={item.id}
                item={item}
                onPress={() => handleQuickLogDefault(item)}
              />
            ))}
          </ScrollView>

          {/* "My Meal Routines" 1-Tap Shortcuts */}
          {mealTemplates.length > 0 && (
            <View style={styles.routinesBanner}>
              <View style={styles.sectionTitleRow}>
                <View style={styles.sectionTitleWithIcon}>
                  <Layers size={18} color={colors.lavender} />
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>My Meal Routines</Text>
                </View>
                <TouchableOpacity onPress={() => navigation.navigate('MealRoutineTemplates')}>
                  <Text style={[styles.seeAllText, { color: colors.lavender }]}>View All</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ paddingLeft: 16 }}
              >
                {mealTemplates.slice(0, 3).map((template) => (
                  <TouchableOpacity
                    key={template.id}
                    activeOpacity={0.85}
                    style={[
                      styles.routinePill,
                      {
                        backgroundColor: colors.glassBg,
                        borderColor: colors.glassBorder,
                      },
                    ]}
                    onPress={async () => {
                      const logged = await logMealRoutineTemplate(template);
                      showToast({
                        message: `Added ${template.name} (${logged.length} items)!`,
                        type: 'success',
                      });
                    }}
                  >
                    <Text style={[styles.routineName, { color: colors.text }]}>
                      + Add {template.name}
                    </Text>
                    <Text style={[styles.routineCount, { color: colors.lavender }]}>
                      {template.items.length} items • 1-tap
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Today's Meals Accordion */}
          <View style={styles.mealsHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.text, marginLeft: 16 }]}>
              Today's Meals
            </Text>
          </View>

          <View style={styles.mealsContainer}>
            {mealGroups.map((mealGroup) => (
              <MealCard
                key={mealGroup.meal_type}
                mealGroup={mealGroup}
                onAddFood={() => handleOpenPortionModal(mealGroup.meal_type)}
                onDeleteItem={async (id) => {
                  await deleteFoodLog(id);
                  showToast({ message: 'Food item deleted', type: 'info' });
                }}
              />
            ))}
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
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarGlowWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '900',
  },
  greetingTextWrap: {
    justifyContent: 'center',
  },
  greetingSub: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  userName: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  activeDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginVertical: 8,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  dateArrow: {
    padding: 6,
  },
  dateCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    fontWeight: '800',
  },
  statusRibbon: {
    marginVertical: 6,
  },
  macroGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    marginTop: 8,
  },
  hydrationContainer: {
    paddingHorizontal: 16,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 18,
    marginBottom: 10,
  },
  sectionTitleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
    marginLeft: 6,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
  },
  dailyFoodsScroll: {
    marginVertical: 4,
  },
  routinesBanner: {
    marginTop: 6,
  },
  routinePill: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 10,
    marginBottom: 4,
  },
  routineName: {
    fontSize: 13,
    fontWeight: '800',
  },
  routineCount: {
    fontSize: 11,
    marginTop: 2,
    fontWeight: '600',
  },
  mealsHeaderRow: {
    marginTop: 18,
    marginBottom: 4,
  },
  mealsContainer: {
    paddingHorizontal: 16,
  },
});
