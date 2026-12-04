import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Plus, Star } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FoodItem } from '../../types/food';
import { useTheme } from '../../context/ThemeContext';
import { NutritionEngine } from '../../services/nutrition/engine';
import { Badge } from '../common/Badge';

interface FoodCardProps {
  food: FoodItem;
  onPress: () => void;
  onQuickAdd: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

export const FoodCard: React.FC<FoodCardProps> = ({
  food,
  onPress,
  onQuickAdd,
  isFavorite = false,
  onToggleFavorite,
}) => {
  const { colors, isDark } = useTheme();

  // Compute standard portion nutrition
  const standardNutrients = NutritionEngine.calculate(
    food,
    food.standard_portion_grams,
    'weight_g'
  );

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      style={[
        styles.cardOuter,
        {
          borderColor: colors.glassBorder,
          shadowColor: colors.primary,
        },
      ]}
    >
      <LinearGradient
        colors={
          isDark
            ? ['rgba(35, 23, 72, 0.85)', 'rgba(21, 14, 46, 0.75)']
            : ['rgba(255, 255, 255, 0.95)', 'rgba(245, 242, 255, 0.9)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardInner}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: food.image_url }} style={styles.image} resizeMode="cover" />

          {/* State Pill (e.g. RAW vs BOILED vs COOKED) */}
          <View style={styles.statePill}>
            <Text style={styles.statePillText}>{food.preparation_state.toUpperCase()}</Text>
          </View>

          {/* Favorite Star */}
          {onToggleFavorite && (
            <TouchableOpacity
              style={styles.favoriteBtn}
              activeOpacity={0.8}
              onPress={onToggleFavorite}
            >
              <Star
                size={16}
                color={isFavorite ? '#FFC253' : 'rgba(255,255,255,0.7)'}
                fill={isFavorite ? '#FFC253' : 'transparent'}
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
              {food.name}
            </Text>
          </View>

          {/* Nutrition badges */}
          <View style={styles.macroRow}>
            <View style={[styles.microBadge, { backgroundColor: isDark ? 'rgba(42, 28, 84, 0.6)' : '#EDE8FD' }]}>
              <Text style={[styles.microText, { color: colors.text }]}>
                {standardNutrients.calories_kcal} kcal
              </Text>
            </View>

            <View style={[styles.microBadge, { backgroundColor: colors.proteinBg, marginLeft: 6 }]}>
              <Text style={[styles.microText, { color: colors.protein, fontWeight: '800' }]}>
                {standardNutrients.protein_g}g Pro
              </Text>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={[styles.portionText, { color: colors.textMuted }]}>
              Basis: {food.serving_basis}
            </Text>

            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                styles.addBtn,
                {
                  backgroundColor: colors.neonMint,
                  shadowColor: colors.neonMint,
                },
              ]}
              onPress={onQuickAdd}
            >
              <Plus size={15} color="#100B24" strokeWidth={3} />
              <Text style={styles.addBtnText}>ADD</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardOuter: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
    marginVertical: 7,
    marginHorizontal: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  cardInner: {
    flexDirection: 'row',
    height: 126,
  },
  imageContainer: {
    width: 122,
    height: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  statePill: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(16, 11, 36, 0.85)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(131, 245, 197, 0.4)',
  },
  statePillText: {
    color: '#83F5C5',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  favoriteBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(16, 11, 36, 0.65)',
    borderRadius: 14,
    padding: 5,
  },
  content: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  titleRow: {
    marginBottom: 4,
  },
  name: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  macroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  microBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  microText: {
    fontSize: 11,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  portionText: {
    fontSize: 11,
    fontWeight: '600',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 3,
  },
  addBtnText: {
    color: '#100B24',
    fontSize: 12,
    fontWeight: '900',
    marginLeft: 2,
    letterSpacing: 0.4,
  },
});
