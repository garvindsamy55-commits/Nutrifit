import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { FloatingIndicator } from '../common/FloatingIndicator';

interface GlowingNutritionOrbProps {
  consumedCalories: number;
  targetCalories: number;
  remainingCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fibreG: number;
  size?: number;
}

export const GlowingNutritionOrb: React.FC<GlowingNutritionOrbProps> = ({
  consumedCalories,
  targetCalories,
  remainingCalories,
  proteinG,
  carbsG,
  fatG,
  fibreG,
  size = 230,
}) => {
  const { colors, isDark } = useTheme();

  // Breathing pulse animation for ambient glow
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  const strokeWidth = 14;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = Math.min(Math.max(consumedCalories / (targetCalories || 1), 0), 1);
  const strokeDashoffset = circumference - progressRatio * circumference;

  return (
    <View style={styles.container}>
      {/* Outer Floating Indicators */}
      <View style={styles.floatingTopRow}>
        <FloatingIndicator
          label="Protein"
          value={`${proteinG}g`}
          color={colors.protein}
          pulse
        />
        <FloatingIndicator
          label="Carbs"
          value={`${carbsG}g`}
          color={colors.carbs}
          pulse
        />
      </View>

      {/* Main Orb Center */}
      <View style={[styles.orbWrapper, { width: size + 40, height: size + 40 }]}>
        {/* Animated Ambient Glow Disc behind SVG */}
        <Animated.View
          style={[
            styles.glowDisc,
            {
              width: size * 1.15,
              height: size * 1.15,
              borderRadius: (size * 1.15) / 2,
              backgroundColor: colors.orbOuterGlow,
              transform: [{ scale: pulseAnim }],
            },
          ]}
        />

        {/* SVG Progress Ring and Radial Core */}
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Defs>
            {/* Ambient Radial Core Gradient */}
            <RadialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#7955E8" stopOpacity="0.35" />
              <Stop offset="65%" stopColor="#1B1238" stopOpacity="0.25" />
              <Stop offset="100%" stopColor="#100B24" stopOpacity="0" />
            </RadialGradient>

            {/* Neon Violet to Mint Progress Gradient */}
            <SvgLinearGradient id="neonGradient" x1="0%" y1="100%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#7955E8" />
              <Stop offset="50%" stopColor="#B8A1FF" />
              <Stop offset="100%" stopColor="#83F5C5" />
            </SvgLinearGradient>
          </Defs>

          {/* Central Radial Glow Disc */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius - 8}
            fill="url(#coreGlow)"
          />

          {/* Background Ring Track */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={isDark ? 'rgba(184, 161, 255, 0.12)' : 'rgba(121, 85, 232, 0.12)'}
            strokeWidth={strokeWidth}
            fill="none"
          />

          {/* Glowing Animated Progress Stroke */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#neonGradient)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="none"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>

        {/* Core Center Text Content */}
        <View style={styles.centerContent}>
          <Text style={[styles.calValue, { color: colors.text }]}>
            {consumedCalories.toLocaleString()}
          </Text>
          <Text style={[styles.consumedLabel, { color: colors.lavender }]}>
            Consumed today
          </Text>

          <View style={[styles.remainingPill, { backgroundColor: 'rgba(131, 245, 197, 0.12)', borderColor: 'rgba(131, 245, 197, 0.3)' }]}>
            <Text style={[styles.remainingText, { color: colors.neonMint }]}>
              {remainingCalories.toLocaleString()} kcal remaining
            </Text>
          </View>
        </View>
      </View>

      {/* Outer Floating Bottom Indicators */}
      <View style={styles.floatingBottomRow}>
        <FloatingIndicator
          label="Fat"
          value={`${fatG}g`}
          color={colors.fat}
          pulse
        />
        <FloatingIndicator
          label="Fibre"
          value={`${fibreG}g`}
          color={colors.fibre}
          pulse
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
    position: 'relative',
  },
  floatingTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
    zIndex: 10,
    marginBottom: -16,
  },
  floatingBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
    zIndex: 10,
    marginTop: -16,
  },
  orbWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glowDisc: {
    position: 'absolute',
    filter: 'blur(35px)',
  },
  centerContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calValue: {
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -1,
  },
  consumedLabel: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: -2,
    marginBottom: 8,
  },
  remainingPill: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  remainingText: {
    fontSize: 12,
    fontWeight: '800',
  },
});
