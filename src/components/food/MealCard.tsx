import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Trash2, Plus, Sunrise, Sun, Coffee, Moon } from 'lucide-react-native';
import { MealGroup } from '../../types/meal';
import { useTheme } from '../../context/ThemeContext';
import { GlassCard } from '../common/GlassCard';
import { formatQuantityWithUnit } from '../../services/nutrition/units';

interface MealCardProps {
  mealGroup: MealGroup;
  onAddFood: () => void;
  onDeleteItem: (id: string) => void;
}

export const MealCard: React.FC<MealCardProps> = ({
  mealGroup,
  onAddFood,
  onDeleteItem,
}) => {
  const { colors, isDark } = useTheme();

  const getMealIcon = () => {
    switch (mealGroup.meal_type) {
      case 'breakfast':
        return <Sunrise size={18} color="#FFC253" />;
      case 'lunch':
        return <Sun size={18} color="#83F5C5" />;
      case 'snacks':
        return <Coffee size={18} color="#B8A1FF" />;
      case 'dinner':
        return <Moon size={18} color="#70A6FF" />;
    }
  };

  return (
    <GlassCard style={styles.card} variant="normal">
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={[styles.iconWrap, { backgroundColor: isDark ? 'rgba(42, 28, 84, 0.7)' : '#EDE8FD' }]}>
            {getMealIcon()}
          </View>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>{mealGroup.title}</Text>
            <Text style={[styles.totalCalories, { color: colors.lavender }]}>
              {mealGroup.total_calories} kcal •{' '}
              <Text style={{ color: colors.neonMint, fontWeight: '800' }}>
                {mealGroup.total_protein_g}g protein
              </Text>
            </Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.addBtn, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
          onPress={onAddFood}
        >
          <Plus size={15} color="#FFFFFF" strokeWidth={2.5} />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      {/* Item List */}
      {mealGroup.items.length === 0 ? (
        <View style={[styles.emptyWrap, { backgroundColor: isDark ? 'rgba(27, 18, 56, 0.4)' : '#F5F3FF' }]}>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            No foods logged yet for {mealGroup.title.toLowerCase()}.
          </Text>
        </View>
      ) : (
        <View style={styles.itemsList}>
          {mealGroup.items.map((item) => (
            <View
              key={item.id}
              style={[
                styles.itemRow,
                { borderBottomColor: isDark ? 'rgba(184, 161, 255, 0.1)' : colors.border },
              ]}
            >
              <View style={styles.itemInfo}>
                <Text style={[styles.itemName, { color: colors.text }]}>
                  {item.food_item.name}
                </Text>
                <Text style={[styles.itemSub, { color: colors.textSecondary }]}>
                  {formatQuantityWithUnit(item.quantity, item.unit)} ({item.grams_equivalent}g)
                  {' • '}
                  <Text style={{ color: colors.neonMint, fontWeight: '700' }}>
                    {item.nutrients.protein_g}g pro
                  </Text>
                </Text>
              </View>

              <View style={styles.itemActions}>
                <Text style={[styles.itemCalories, { color: colors.text }]}>
                  {item.nutrients.calories_kcal} kcal
                </Text>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => onDeleteItem(item.id)}
                  style={styles.deleteBtn}
                >
                  <Trash2 size={16} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 7,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  totalCalories: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 3,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
    marginLeft: 4,
  },
  emptyWrap: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 13,
    fontWeight: '500',
  },
  itemsList: {
    marginTop: 4,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  itemInfo: {
    flex: 1,
    marginRight: 10,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
  },
  itemSub: {
    fontSize: 12,
    marginTop: 2,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemCalories: {
    fontSize: 14,
    fontWeight: '800',
    marginRight: 10,
  },
  deleteBtn: {
    padding: 6,
  },
});
