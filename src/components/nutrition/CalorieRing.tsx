import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';

interface CalorieRingProps {
  consumed: number;
  target: number;
  remaining: number;
  size?: number;
  strokeWidth?: number;
}

export const CalorieRing: React.FC<CalorieRingProps> = ({
  consumed,
  target,
  remaining,
  size = 200,
  strokeWidth = 16,
}) => {
  const { colors, isDark } = useTheme();

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = Math.min(Math.max(consumed / (target || 1), 0), 1);
  const strokeDashoffset = circumference - progressRatio * circumference;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Defs>
          <LinearGradient id="calorieGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={colors.accent} />
            <Stop offset="100%" stopColor={colors.primary} />
          </LinearGradient>
        </Defs>

        {/* Background Track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={isDark ? '#22223D' : '#E9EBF5'}
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Active Progress Circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#calorieGradient)"
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>

      {/* Center Metrics Content */}
      <View style={styles.centerContent}>
        <Text style={[styles.remainingLabel, { color: colors.textSecondary }]}>
          REMAINING
        </Text>
        <Text style={[styles.remainingValue, { color: colors.text }]}>
          {remaining.toLocaleString()}
        </Text>
        <Text style={[styles.unit, { color: colors.textMuted }]}>kcal</Text>

        <View style={styles.subMetrics}>
          <Text style={[styles.subText, { color: colors.textSecondary }]}>
            Target: <Text style={{ fontWeight: '700', color: colors.text }}>{target}</Text>
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: 10,
  },
  centerContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  remainingLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  remainingValue: {
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  unit: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: -2,
  },
  subMetrics: {
    marginTop: 6,
  },
  subText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
