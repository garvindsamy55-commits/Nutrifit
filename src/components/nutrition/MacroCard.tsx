import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { GlassCard } from '../common/GlassCard';

interface MacroCardProps {
  name: 'Protein' | 'Carbs' | 'Fat' | 'Fibre';
  consumed: number;
  target: number;
  unit?: string;
}

export const MacroCard: React.FC<MacroCardProps> = ({
  name,
  consumed,
  target,
  unit = 'g',
}) => {
  const { colors, isDark } = useTheme();

  const getMacroConfig = () => {
    switch (name) {
      case 'Protein':
        return {
          color: colors.protein,
          glow: colors.proteinGlow,
          gradient: ['#FF708F', '#E11D48'] as [string, string],
        };
      case 'Carbs':
        return {
          color: colors.carbs,
          glow: colors.carbsGlow,
          gradient: ['#70A6FF', '#3B82F6'] as [string, string],
        };
      case 'Fat':
        return {
          color: colors.fat,
          glow: colors.fatGlow,
          gradient: ['#FFC253', '#F59E0B'] as [string, string],
        };
      case 'Fibre':
        return {
          color: colors.fibre,
          glow: colors.fibreGlow,
          gradient: ['#83F5C5', '#10B981'] as [string, string],
        };
    }
  };

  const { color, glow, gradient } = getMacroConfig();
  const ratio = Math.min(consumed / (target || 1), 1);
  const percent = Math.round(ratio * 100);

  return (
    <GlassCard style={styles.card} glowColor={glow} variant="subtle">
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={[styles.dot, { backgroundColor: color, shadowColor: color }]} />
          <Text style={[styles.name, { color: colors.lavender }]}>{name}</Text>
        </View>
        <Text style={[styles.percentage, { color }]}>{percent}%</Text>
      </View>

      <View style={styles.valuesRow}>
        <Text style={[styles.consumed, { color: colors.text }]}>
          {consumed}
          <Text style={[styles.target, { color: colors.textMuted }]}> / {target} {unit}</Text>
        </Text>
      </View>

      {/* Progress Track */}
      <View
        style={[
          styles.track,
          {
            backgroundColor: isDark ? 'rgba(184, 161, 255, 0.1)' : '#E9EBF5',
          },
        ]}
      >
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.bar, { width: `${percent}%` }]}
        />
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '45%',
    margin: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginRight: 6,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 3,
  },
  name: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  percentage: {
    fontSize: 12,
    fontWeight: '800',
  },
  valuesRow: {
    marginBottom: 8,
  },
  consumed: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  target: {
    fontSize: 12,
    fontWeight: '600',
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 3,
  },
});
