import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Award, Droplet, Plus, Calendar, TrendingUp, Zap, Sparkles } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { useNutrition } from '../../context/NutritionContext';
import { useToast } from '../../context/ToastContext';
import { GlassScreenWrapper } from '../../components/common/GlassScreenWrapper';
import { GlassCard } from '../../components/common/GlassCard';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';

type TimeFilter = 'daily' | 'weekly' | 'monthly';

export const ProgressScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const { summary, weightHistory, recordWeight } = useNutrition();
  const { showToast } = useToast();

  const [timeFilter, setTimeFilter] = useState<TimeFilter>('weekly');
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [weightInput, setWeightInput] = useState('74.0');

  // Weekly calorie trend bars
  const weeklyTrendData = [
    { day: 'Mon', calories: 2350, protein: 142, goalMet: true },
    { day: 'Tue', calories: 2420, protein: 148, goalMet: true },
    { day: 'Wed', calories: 2180, protein: 130, goalMet: false },
    { day: 'Thu', calories: 2500, protein: 152, goalMet: true },
    { day: 'Fri', calories: 2390, protein: 145, goalMet: true },
    { day: 'Sat', calories: 2600, protein: 160, goalMet: true },
    { day: 'Sun', calories: summary.consumed_calories || 2450, protein: summary.consumed_protein_g || 148, goalMet: true },
  ];

  const handleRecordWeight = async () => {
    const parsed = parseFloat(weightInput);
    if (!isNaN(parsed) && parsed > 0) {
      await recordWeight(parsed);
      setShowWeightModal(false);
      showToast({ message: `Weight recorded: ${parsed} kg`, type: 'success' });
    }
  };

  return (
    <GlassScreenWrapper>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={[styles.badgeIcon, { backgroundColor: colors.neonMint + '25' }]}>
                <TrendingUp size={20} color={colors.neonMint} />
              </View>
              <Text style={[styles.title, { color: colors.text }]}>PROGRESS & ANALYTICS</Text>
            </View>
            <Text style={[styles.subtitle, { color: colors.lavender }]}>
              Track your weekly calorie compliance, protein consistency and bodyweight trends
            </Text>
          </View>

          {/* Filter Switcher: Daily, Weekly, Monthly */}
          <View style={[styles.filterBar, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
            {(['daily', 'weekly', 'monthly'] as TimeFilter[]).map((f) => {
              const isSelected = timeFilter === f;
              return (
                <TouchableOpacity
                  key={f}
                  style={[
                    styles.filterBtn,
                    isSelected && { backgroundColor: colors.primary },
                  ]}
                  onPress={() => setTimeFilter(f)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      { color: isSelected ? '#FFFFFF' : colors.lavender },
                    ]}
                  >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Consistency Score Card */}
          <GlassCard style={styles.scoreCard} variant="accentGlow" glowColor={colors.neonMint}>
            <View style={styles.scoreRow}>
              <View>
                <Text style={[styles.scoreLabel, { color: colors.lavender }]}>
                  NUTRITION COMPLIANCE SCORE
                </Text>
                <Text style={[styles.scoreValue, { color: colors.neonMint }]}>88%</Text>
                <Text style={[styles.scoreDesc, { color: colors.lavender }]}>
                  6 of 7 days strictly within target macronutrient range
                </Text>
              </View>
              <View style={[styles.badgeWrap, { backgroundColor: 'rgba(131, 245, 197, 0.18)' }]}>
                <Award size={36} color={colors.neonMint} />
              </View>
            </View>
          </GlassCard>

          {/* Weekly Calorie Trends Bar Chart */}
          <GlassCard style={styles.chartCard} variant="normal">
            <Text style={[styles.chartTitle, { color: colors.text }]}>Calorie Compliance (Weekly)</Text>
            <Text style={[styles.chartSub, { color: colors.lavender }]}>
              Daily Target: {summary.target_calories} kcal
            </Text>

            <View style={styles.barChartContainer}>
              {weeklyTrendData.map((d, index) => {
                const heightPercent = Math.min((d.calories / 3000) * 100, 100);
                return (
                  <View key={index} style={styles.barCol}>
                    <Text style={[styles.barCalText, { color: colors.lavender }]}>
                      {d.calories}
                    </Text>
                    <View style={[styles.barTrack, { backgroundColor: isDark ? 'rgba(42, 28, 84, 0.5)' : '#EDE8FD' }]}>
                      <LinearGradient
                        colors={
                          d.goalMet
                            ? ['#83F5C5', '#10B981']
                            : ['#B8A1FF', '#7955E8']
                        }
                        start={{ x: 0, y: 1 }}
                        end={{ x: 0, y: 0 }}
                        style={[
                          styles.barFill,
                          {
                            height: `${heightPercent}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.barDayText, { color: colors.text }]}>{d.day}</Text>
                  </View>
                );
              })}
            </View>
          </GlassCard>

          {/* Protein Trends Card */}
          <GlassCard style={styles.chartCard} variant="subtle">
            <Text style={[styles.chartTitle, { color: colors.text }]}>Protein Intake Consistency</Text>
            <Text style={[styles.chartSub, { color: colors.protein }]}>
              Weekly Average: 147g / day (Target: {summary.target_protein_g}g)
            </Text>

            <View style={styles.macroPillRow}>
              <View style={[styles.proteinTag, { backgroundColor: colors.proteinBg, borderColor: colors.protein + '40' }]}>
                <Text style={[styles.proteinTagText, { color: colors.protein }]}>
                  Lean Muscle Synthesis: High (100% Target Met)
                </Text>
              </View>
            </View>
          </GlassCard>

          {/* Weight Tracking Section */}
          <GlassCard style={styles.chartCard} variant="normal">
            <View style={styles.weightHeader}>
              <View>
                <Text style={[styles.chartTitle, { color: colors.text }]}>Bodyweight History</Text>
                <Text style={[styles.chartSub, { color: colors.lavender }]}>
                  Current: {weightHistory[weightHistory.length - 1]?.weight_kg || 74.0} kg
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.addWeightBtn, { backgroundColor: colors.neonMint, shadowColor: colors.neonMint }]}
                onPress={() => setShowWeightModal(true)}
              >
                <Plus size={15} color="#100B24" strokeWidth={3} />
                <Text style={styles.addWeightText}>Record</Text>
              </TouchableOpacity>
            </View>

            {/* Weight Log History List */}
            <View style={styles.weightList}>
              {weightHistory.map((w) => (
                <View
                  key={w.id}
                  style={[styles.weightRow, { borderBottomColor: isDark ? 'rgba(184, 161, 255, 0.1)' : colors.border }]}
                >
                  <Text style={[styles.weightDate, { color: colors.lavender }]}>
                    {w.date}
                  </Text>
                  <Text style={[styles.weightVal, { color: colors.text }]}>
                    {w.weight_kg} kg
                  </Text>
                </View>
              ))}
            </View>
          </GlassCard>

          {/* Add Weight Modal */}
          {showWeightModal && (
            <View style={styles.weightModalOverlay}>
              <View style={[styles.weightModalBox, { backgroundColor: isDark ? '#1C1238' : '#FFF', borderColor: colors.glassBorder }]}>
                <Text style={[styles.weightModalTitle, { color: colors.text }]}>Record Today's Weight</Text>
                <Input
                  label="Weight (kg)"
                  value={weightInput}
                  onChangeText={setWeightInput}
                  keyboardType="decimal-pad"
                  placeholder="e.g. 74.5"
                />
                <View style={styles.modalBtns}>
                  <Button
                    title="Cancel"
                    variant="ghost"
                    onPress={() => setShowWeightModal(false)}
                    style={{ flex: 1, marginRight: 8 }}
                  />
                  <Button
                    title="Save Weight"
                    variant="accent"
                    onPress={handleRecordWeight}
                    style={{ flex: 1 }}
                  />
                </View>
              </View>
            </View>
          )}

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
  filterBar: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    padding: 4,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '800',
  },
  scoreCard: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: '900',
    marginVertical: 2,
    letterSpacing: -1,
  },
  scoreDesc: {
    fontSize: 12,
    fontWeight: '600',
  },
  badgeWrap: {
    width: 66,
    height: 66,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartCard: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  chartSub: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
    marginBottom: 12,
  },
  barChartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 160,
    paddingTop: 16,
  },
  barCol: {
    alignItems: 'center',
    flex: 1,
  },
  barCalText: {
    fontSize: 9,
    fontWeight: '700',
    marginBottom: 4,
  },
  barTrack: {
    width: 20,
    height: 100,
    borderRadius: 10,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 10,
  },
  barDayText: {
    fontSize: 11,
    fontWeight: '800',
    marginTop: 6,
  },
  macroPillRow: {
    marginTop: 6,
  },
  proteinTag: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  proteinTagText: {
    fontSize: 12,
    fontWeight: '800',
  },
  weightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addWeightBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 3,
  },
  addWeightText: {
    color: '#100B24',
    fontSize: 12,
    fontWeight: '900',
    marginLeft: 4,
  },
  weightList: {
    marginTop: 10,
  },
  weightRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  weightDate: {
    fontSize: 13,
    fontWeight: '600',
  },
  weightVal: {
    fontSize: 14,
    fontWeight: '900',
  },
  weightModalOverlay: {
    marginHorizontal: 16,
    marginTop: 10,
  },
  weightModalBox: {
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
  },
  weightModalTitle: {
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 8,
  },
  modalBtns: {
    flexDirection: 'row',
    marginTop: 8,
  },
});
