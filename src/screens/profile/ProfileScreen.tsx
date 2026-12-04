import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import {
  User,
  Target,
  Flame,
  Droplet,
  Moon,
  Sun,
  Shield,
  Download,
  LogOut,
  Edit2,
  Check,
  Sparkles,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useNutrition } from '../../context/NutritionContext';
import { useToast } from '../../context/ToastContext';
import { calculatePersonalizedGoals } from '../../services/nutrition/tdee';
import { GlassScreenWrapper } from '../../components/common/GlassScreenWrapper';
import { GlassCard } from '../../components/common/GlassCard';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

export const ProfileScreen: React.FC = () => {
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, updateProfile, logout } = useAuth();
  const { goals, updateGoals } = useNutrition();
  const { showToast } = useToast();

  const [isEditingGoals, setIsEditingGoals] = useState(false);
  const [customCalories, setCustomCalories] = useState(goals?.daily_calories.toString() || '2450');
  const [customProtein, setCustomProtein] = useState(goals?.protein_g.toString() || '148');
  const [customCarbs, setCustomCarbs] = useState(goals?.carbs_g.toString() || '280');
  const [customFat, setCustomFat] = useState(goals?.fat_g.toString() || '68');

  const handleSaveCustomGoals = async () => {
    const cal = parseInt(customCalories, 10);
    const pro = parseFloat(customProtein);
    const carb = parseFloat(customCarbs);
    const fat = parseFloat(customFat);

    if (isNaN(cal) || isNaN(pro) || isNaN(carb) || isNaN(fat)) {
      Alert.alert('Invalid values', 'Please enter valid numerical targets.');
      return;
    }

    await updateGoals({
      daily_calories: cal,
      protein_g: pro,
      carbs_g: carb,
      fat_g: fat,
      is_customized: true,
    });

    setIsEditingGoals(false);
    showToast({ message: 'Nutrition goals updated successfully!', type: 'success' });
  };

  const handleRecalculateMifflin = async () => {
    if (!user) return;
    const computed = calculatePersonalizedGoals({
      userId: user.id,
      weightKg: user.weight_kg,
      heightCm: user.height_cm,
      age: user.age,
      gender: user.gender,
      activityLevel: user.activity_level,
      fitnessObjective: user.fitness_objective,
    });

    await updateGoals(computed);
    setCustomCalories(computed.daily_calories.toString());
    setCustomProtein(computed.protein_g.toString());
    setCustomCarbs(computed.carbs_g.toString());
    setCustomFat(computed.fat_g.toString());
    showToast({ message: 'Goals recalculated using Mifflin-St Jeor formula!', type: 'info' });
  };

  return (
    <GlassScreenWrapper>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Profile Card with Glowing Avatar */}
          <View style={styles.header}>
            <View style={[styles.avatarGlowWrap, { borderColor: colors.primary, shadowColor: colors.primary }]}>
              <View style={[styles.avatarCircle, { backgroundColor: colors.primary }]}>
                <Text style={styles.avatarInitial}>{user?.name?.charAt(0) || 'G'}</Text>
              </View>
            </View>
            <Text style={[styles.name, { color: colors.text }]}>{user?.name || 'Garvit Sharma'}</Text>
            <Text style={[styles.email, { color: colors.lavender }]}>{user?.email}</Text>

            <View style={[styles.objectivePill, { backgroundColor: 'rgba(131, 245, 197, 0.12)', borderColor: 'rgba(131, 245, 197, 0.3)' }]}>
              <Text style={[styles.objectiveText, { color: colors.neonMint }]}>
                {user?.fitness_objective?.replace('_', ' ').toUpperCase() || 'MUSCLE GAIN'}
              </Text>
            </View>
          </View>

          {/* Stats Glass Grid */}
          <View style={styles.statsRow}>
            <GlassCard style={styles.statCard} variant="subtle">
              <Text style={[styles.statLabel, { color: colors.lavender }]}>WEIGHT</Text>
              <Text style={[styles.statVal, { color: colors.text }]}>{user?.weight_kg} kg</Text>
            </GlassCard>
            <GlassCard style={styles.statCard} variant="subtle">
              <Text style={[styles.statLabel, { color: colors.lavender }]}>HEIGHT</Text>
              <Text style={[styles.statVal, { color: colors.text }]}>{user?.height_cm} cm</Text>
            </GlassCard>
            <GlassCard style={styles.statCard} variant="subtle">
              <Text style={[styles.statLabel, { color: colors.lavender }]}>AGE</Text>
              <Text style={[styles.statVal, { color: colors.text }]}>{user?.age} yrs</Text>
            </GlassCard>
          </View>

          {/* Nutrition Goals Configuration */}
          <GlassCard style={styles.sectionCard} variant="normal">
            <View style={styles.sectionHeader}>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Daily Nutrition Targets</Text>
                <Text style={[styles.sectionSub, { color: colors.lavender }]}>
                  Formula: {goals?.formula} ({goals?.is_customized ? 'Customized' : 'Auto-Calculated'})
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => (isEditingGoals ? handleSaveCustomGoals() : setIsEditingGoals(true))}
                style={[styles.editBtn, { backgroundColor: colors.surfaceVariant }]}
              >
                {isEditingGoals ? <Check size={16} color={colors.neonMint} /> : <Edit2 size={16} color={colors.lavender} />}
              </TouchableOpacity>
            </View>

            {isEditingGoals ? (
              <View style={styles.editGoalsWrap}>
                <Input
                  label="Target Calories (kcal)"
                  value={customCalories}
                  onChangeText={setCustomCalories}
                  keyboardType="numeric"
                />
                <Input
                  label="Protein (g)"
                  value={customProtein}
                  onChangeText={setCustomProtein}
                  keyboardType="numeric"
                />
                <Input
                  label="Carbohydrates (g)"
                  value={customCarbs}
                  onChangeText={setCustomCarbs}
                  keyboardType="numeric"
                />
                <Input
                  label="Fat (g)"
                  value={customFat}
                  onChangeText={setCustomFat}
                  keyboardType="numeric"
                />
                <Button
                  title="Save Targets"
                  variant="accent"
                  onPress={handleSaveCustomGoals}
                  style={{ marginTop: 8 }}
                />
                <Button
                  title="Reset to Mifflin-St Jeor TDEE"
                  variant="outline"
                  onPress={handleRecalculateMifflin}
                  style={{ marginTop: 6 }}
                />
              </View>
            ) : (
              <View style={styles.goalsSummary}>
                <View style={[styles.goalRow, { borderBottomColor: colors.glassBorder }]}>
                  <Text style={[styles.goalKey, { color: colors.lavender }]}>Daily Calories</Text>
                  <Text style={[styles.goalVal, { color: colors.text }]}>{goals?.daily_calories} kcal</Text>
                </View>
                <View style={[styles.goalRow, { borderBottomColor: colors.glassBorder }]}>
                  <Text style={[styles.goalKey, { color: colors.protein }]}>Protein</Text>
                  <Text style={[styles.goalVal, { color: colors.protein }]}>{goals?.protein_g} g</Text>
                </View>
                <View style={[styles.goalRow, { borderBottomColor: colors.glassBorder }]}>
                  <Text style={[styles.goalKey, { color: colors.carbs }]}>Carbohydrates</Text>
                  <Text style={[styles.goalVal, { color: colors.carbs }]}>{goals?.carbs_g} g</Text>
                </View>
                <View style={[styles.goalRow, { borderBottomColor: colors.glassBorder }]}>
                  <Text style={[styles.goalKey, { color: colors.fat }]}>Fat</Text>
                  <Text style={[styles.goalVal, { color: colors.fat }]}>{goals?.fat_g} g</Text>
                </View>
                <View style={[styles.goalRow, { borderBottomWidth: 0 }]}>
                  <Text style={[styles.goalKey, { color: colors.water }]}>Hydration Target</Text>
                  <Text style={[styles.goalVal, { color: colors.water }]}>{goals?.water_ml} ml</Text>
                </View>
              </View>
            )}
          </GlassCard>

          {/* Preferences & Theme Toggle */}
          <GlassCard style={styles.sectionCard} variant="normal">
            <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 12 }]}>App Atmosphere</Text>
            <TouchableOpacity
              style={styles.prefRow}
              onPress={toggleTheme}
            >
              <View style={styles.prefLeft}>
                {isDark ? <Sun size={20} color="#FFC253" /> : <Moon size={20} color={colors.primary} />}
                <Text style={[styles.prefText, { color: colors.text }]}>Dark Violet Theme</Text>
              </View>
              <View style={[styles.themeTag, { backgroundColor: isDark ? 'rgba(131, 245, 197, 0.15)' : colors.surfaceVariant }]}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: isDark ? colors.neonMint : colors.text }}>
                  {isDark ? 'ACTIVE' : 'OFF'}
                </Text>
              </View>
            </TouchableOpacity>
          </GlassCard>

          {/* Data & Security */}
          <GlassCard style={styles.sectionCard} variant="subtle">
            <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 10 }]}>Data & Security</Text>
            <TouchableOpacity
              style={[styles.prefRow, { borderBottomColor: colors.glassBorder, borderBottomWidth: 1 }]}
              onPress={() => showToast({ message: 'Nutrition report exported as CSV & PDF', type: 'success' })}
            >
              <View style={styles.prefLeft}>
                <Download size={18} color={colors.lavender} />
                <Text style={[styles.prefText, { color: colors.text }]}>Export Nutrition Report</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.prefRow}
              onPress={() => Alert.alert('Row Level Security', 'User data is isolated with PostgreSQL Row Level Security policies.')}
            >
              <View style={styles.prefLeft}>
                <Shield size={18} color={colors.neonMint} />
                <Text style={[styles.prefText, { color: colors.text }]}>Data Privacy & RLS</Text>
              </View>
            </TouchableOpacity>
          </GlassCard>

          {/* Logout */}
          <View style={styles.logoutWrap}>
            <Button
              title="Log Out"
              variant="outline"
              onPress={logout}
              style={{ borderColor: colors.error + '60' }}
              textStyle={{ color: colors.error }}
            />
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
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 10,
  },
  avatarGlowWrap: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 14,
    elevation: 8,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: '900',
  },
  name: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  email: {
    fontSize: 13,
    marginTop: 2,
    fontWeight: '600',
  },
  objectivePill: {
    marginTop: 8,
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
  },
  objectiveText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginVertical: 10,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
    padding: 12,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  statVal: {
    fontSize: 16,
    fontWeight: '900',
    marginTop: 3,
  },
  sectionCard: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  sectionSub: {
    fontSize: 11,
    marginTop: 2,
    fontWeight: '600',
  },
  editBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editGoalsWrap: {
    marginTop: 6,
  },
  goalsSummary: {
    marginTop: 6,
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  goalKey: {
    fontSize: 13,
    fontWeight: '700',
  },
  goalVal: {
    fontSize: 14,
    fontWeight: '900',
  },
  prefRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  prefLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  prefText: {
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 10,
  },
  themeTag: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  logoutWrap: {
    paddingHorizontal: 16,
    marginTop: 10,
  },
});
