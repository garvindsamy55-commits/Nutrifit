import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Plus } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { UserDefaultFoodQuantity } from '../../types/food';
import { useTheme } from '../../context/ThemeContext';
import { formatQuantityWithUnit } from '../../services/nutrition/units';
import { NutritionEngine } from '../../services/nutrition/engine';

interface DefaultFoodBadgeProps {
  item: UserDefaultFoodQuantity;
  onPress: () => void;
}

export const DefaultFoodBadge: React.FC<DefaultFoodBadgeProps> = ({ item, onPress }) => {
  const { colors, isDark } = useTheme();

  if (!item.food_item) return null;

  const nutrients = NutritionEngine.calculate(
    item.food_item,
    item.default_quantity,
    item.default_unit
  );

  return (
    <TouchableOpacity
      activeOpacity={0.84}
      onPress={onPress}
      style={[
        styles.chipOuter,
        {
          borderColor: colors.glassBorder,
          shadowColor: colors.primary,
        },
      ]}
    >
      <LinearGradient
        colors={
          isDark
            ? ['rgba(38, 25, 78, 0.85)', 'rgba(23, 15, 50, 0.75)']
            : ['rgba(255, 255, 255, 0.95)', 'rgba(240, 235, 255, 0.9)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.chipInner}
      >
        <Image source={{ uri: item.food_item.image_url }} style={styles.foodImg} />
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {item.preset_name || item.food_item.name}
          </Text>
          <Text style={[styles.quantity, { color: colors.lavender }]}>
            {formatQuantityWithUnit(item.default_quantity, item.default_unit)} •{' '}
            <Text style={{ color: colors.neonMint, fontWeight: '800' }}>
              {nutrients.protein_g}g pro
            </Text>
          </Text>
        </View>

        <View style={[styles.addIconWrap, { backgroundColor: colors.neonMint, shadowColor: colors.neonMint }]}>
          <Plus size={14} color="#100B24" strokeWidth={3} />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chipOuter: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    marginRight: 10,
    minWidth: 195,
    maxWidth: 235,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  chipInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  foodImg: {
    width: 38,
    height: 38,
    borderRadius: 12,
    marginRight: 10,
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  quantity: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  addIconWrap: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 3,
  },
});
