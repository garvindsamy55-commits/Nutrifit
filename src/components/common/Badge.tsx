import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'accent' | 'protein' | 'carbs' | 'fat' | 'fibre' | 'neutral';
  size?: 'small' | 'medium';
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'neutral',
  size = 'small',
  icon,
  style,
  textStyle,
}) => {
  const { colors } = useTheme();

  const getColors = () => {
    switch (variant) {
      case 'primary':
        return { bg: colors.primary + '20', text: colors.primary };
      case 'accent':
        return { bg: colors.accent + '25', text: colors.accentDark };
      case 'protein':
        return { bg: colors.proteinBg, text: colors.protein };
      case 'carbs':
        return { bg: colors.carbsBg, text: colors.carbs };
      case 'fat':
        return { bg: colors.fatBg, text: colors.fat };
      case 'fibre':
        return { bg: colors.fibreBg, text: colors.fibre };
      case 'neutral':
      default:
        return { bg: colors.surfaceVariant, text: colors.textSecondary };
    }
  };

  const { bg, text } = getColors();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: bg,
          paddingVertical: size === 'small' ? 3 : 5,
          paddingHorizontal: size === 'small' ? 8 : 12,
        },
        style,
      ]}
    >
      {icon && <View style={styles.icon}>{icon}</View>}
      <Text
        style={[
          styles.text,
          {
            color: text,
            fontSize: size === 'small' ? 11 : 13,
          },
          textStyle,
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontWeight: '700',
    letterSpacing: 0.1,
  },
});
