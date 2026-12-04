import React from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  onPress?: () => void;
  variant?: 'normal' | 'elevated' | 'subtle' | 'accentGlow';
  glowColor?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  contentStyle,
  onPress,
  variant = 'normal',
  glowColor,
}) => {
  const { colors, isDark } = useTheme();

  const getGradientColors = (): [string, string, ...string[]] => {
    if (!isDark) {
      return ['rgba(255, 255, 255, 0.95)', 'rgba(247, 244, 255, 0.85)'];
    }
    switch (variant) {
      case 'elevated':
        return ['rgba(38, 26, 74, 0.88)', 'rgba(24, 16, 50, 0.78)'];
      case 'accentGlow':
        return ['rgba(44, 29, 88, 0.92)', 'rgba(27, 18, 56, 0.8)'];
      case 'subtle':
        return ['rgba(27, 18, 56, 0.55)', 'rgba(20, 13, 42, 0.45)'];
      case 'normal':
      default:
        return ['rgba(32, 22, 66, 0.75)', 'rgba(20, 13, 44, 0.68)'];
    }
  };

  const borderColor =
    variant === 'accentGlow' && glowColor
      ? glowColor + '55'
      : colors.glassBorder;

  const shadowGlow = isDark
    ? {
        shadowColor: glowColor || colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: variant === 'accentGlow' ? 0.35 : 0.18,
        shadowRadius: 16,
        elevation: 6,
      }
    : {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 10,
        elevation: 3,
      };

  const container = (
    <View style={[styles.outer, shadowGlow, { borderColor }, style]}>
      <LinearGradient
        colors={getGradientColors()}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, contentStyle]}
      >
        {children}
      </LinearGradient>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.88} onPress={onPress}>
        {container}
      </TouchableOpacity>
    );
  }

  return container;
};

const styles = StyleSheet.create({
  outer: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
  },
  gradient: {
    padding: 16,
    borderRadius: 21,
  },
});
