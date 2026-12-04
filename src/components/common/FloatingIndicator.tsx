import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

interface FloatingIndicatorProps {
  icon?: React.ReactNode;
  label: string;
  value?: string;
  color?: string;
  style?: ViewStyle;
  pulse?: boolean;
}

export const FloatingIndicator: React.FC<FloatingIndicatorProps> = ({
  icon,
  label,
  value,
  color,
  style,
  pulse = false,
}) => {
  const { colors } = useTheme();
  const accentColor = color || colors.lavender;

  return (
    <View
      style={[
        styles.container,
        {
          borderColor: accentColor + '35',
          shadowColor: accentColor,
        },
        style,
      ]}
    >
      <LinearGradient
        colors={['rgba(35, 23, 72, 0.85)', 'rgba(22, 14, 48, 0.75)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.inner}
      >
        {pulse && (
          <View style={[styles.pulseDot, { backgroundColor: accentColor }]} />
        )}
        {icon && <View style={styles.iconWrap}>{icon}</View>}
        <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
        {value && (
          <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
        )}
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  iconWrap: {
    marginRight: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  value: {
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 6,
  },
});
