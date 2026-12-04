import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Image,
} from 'react-native';
import { Plus, Trash2, Edit3, Check, Star, Zap, Bookmark } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useNutrition } from '../../context/NutritionContext';
import { useToast } from '../../context/ToastContext';
import { foodDatabase } from '../../services/seed/foodDatabase';
import { NutritionEngine } from '../../services/nutrition/engine';
import { formatQuantityWithUnit } from '../../services/nutrition/units';
import { UserDefaultFoodQuantity, ServingUnitType } from '../../types/food';
import { GlassScreenWrapper } from '../../components/common/GlassScreenWrapper';
import { GlassCard } from '../../components/common/GlassCard';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

export const MyDailyFoodsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, isDark } = useTheme();
  const { defaultFoods, logDefaultFoodQuick, saveDefaultFood, deleteDefaultFood } = useNutrition();
  const { showToast } = useToast();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState<string>('');
  const [editUnit, setEditUnit] = useState<ServingUnitType>('weight_g');
  const [editLabel, setEditLabel] = useState<string>('');

  const handleStartEdit = (item: UserDefaultFoodQuantity) => {
    setEditingId(item.id);
    setEditQty(item.default_quantity.toString());
    setEditUnit(item.default_unit);
    setEditLabel(item.preset_name || '');
  };

  const handleSaveEdit = async (item: UserDefaultFoodQuantity) => {
    const parsedQty = parseFloat(editQty);
    if (isNaN(parsedQty) || parsedQty <= 0) {
      Alert.alert('Invalid Quantity', 'Please enter a valid number greater than 0');
      return;
    }

    await saveDefaultFood({
      id: item.id,
      user_id: item.user_id,
      food_item_id: item.food_item_id,
      default_quantity: parsedQty,
      default_unit: editUnit,
      preset_name: editLabel || item.preset_name,
      is_favorite: item.is_favorite,
    });

    setEditingId(null);
    showToast({ message: 'Default portion updated successfully!', type: 'success' });
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Remove Default Food', `Remove ${name} from My Daily Foods?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await deleteDefaultFood(id);
          showToast({ message: `${name} removed from your daily foods`, type: 'info' });
        },
      },
    ]);
  };

  return (
    <GlassScreenWrapper>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={[styles.badgeIcon, { backgroundColor: colors.neonMint + '25' }]}>
                <Bookmark size={20} color={colors.neonMint} />
              </View>
              <Text style={[styles.title, { color: colors.text }]}>MY DAILY FOODS</Text>
            </View>
            <Text style={[styles.subtitle, { color: colors.lavender }]}>
              Configure your regular food portions once. Tap anytime to log instantly without re-entering!
            </Text>
          </View>

          {/* Add Food Shortcut */}
          <View style={styles.addBar}>
            <Button
              title="+ Add Food To Daily Library"
              variant="accent"
              size="medium"
              onPress={() => navigation.navigate('FoodTab', { screen: 'FoodDiscovery' })}
              style={{ width: '100%' }}
            />
          </View>

          {/* Saved Defaults List */}
          <View style={styles.list}>
            {defaultFoods.map((item) => {
              const food = item.food_item || foodDatabase.getFoodById(item.food_item_id);
              if (!food) return null;

              const nutrients = NutritionEngine.calculate(food, item.default_quantity, item.default_unit);
              const isEditing = editingId === item.id;

              return (
                <GlassCard key={item.id} style={styles.itemCard} variant="normal">
                  <View style={styles.topRow}>
                    <View style={styles.foodBrief}>
                      <Image source={{ uri: food.image_url }} style={styles.foodImg} />
                      <View style={styles.foodInfo}>
                        <Text style={[styles.foodName, { color: colors.text }]}>
                          {item.preset_name || food.name}
                        </Text>
                        <Text style={[styles.prepState, { color: colors.neonMint }]}>
                          {food.name} • {food.preparation_state.toUpperCase()}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.actions}>
                      <TouchableOpacity
                        onPress={() => (isEditing ? handleSaveEdit(item) : handleStartEdit(item))}
                        style={[styles.iconBtn, { backgroundColor: colors.surfaceVariant }]}
                      >
                        {isEditing ? <Check size={16} color={colors.neonMint} /> : <Edit3 size={16} color={colors.lavender} />}
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleDelete(item.id, item.preset_name || food.name)}
                        style={[styles.iconBtn, { backgroundColor: 'rgba(255, 107, 139, 0.15)', marginLeft: 6 }]}
                      >
                        <Trash2 size={16} color={colors.error} />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {isEditing ? (
                    <View style={styles.editSection}>
                      <Input
                        label="Label / Preset Name"
                        value={editLabel}
                        onChangeText={setEditLabel}
                        placeholder="e.g. My Morning Scoop"
                      />
                      <View style={styles.editRow}>
                        <Input
                          label="Quantity"
                          value={editQty}
                          onChangeText={setEditQty}
                          keyboardType="decimal-pad"
                          style={{ flex: 1, marginRight: 8 }}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.unitLabel, { color: colors.lavender }]}>Unit</Text>
                          <View style={styles.unitSelector}>
                            {['weight_g', 'volume_ml', 'piece', 'scoop', 'slice'].map((u) => (
                              <TouchableOpacity
                                key={u}
                                style={[
                                  styles.unitChip,
                                  {
                                    backgroundColor: editUnit === u ? colors.primary : colors.surfaceVariant,
                                  },
                                ]}
                                onPress={() => setEditUnit(u as ServingUnitType)}
                              >
                                <Text
                                  style={{
                                    fontSize: 10,
                                    fontWeight: '800',
                                    color: editUnit === u ? '#FFF' : colors.text,
                                  }}
                                >
                                  {u.replace('weight_', '').replace('volume_', '')}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </View>
                        </View>
                      </View>
                      <Button
                        title="Save Changes"
                        variant="primary"
                        size="small"
                        onPress={() => handleSaveEdit(item)}
                        style={{ marginTop: 8 }}
                      />
                    </View>
                  ) : (
                    <View style={styles.displaySection}>
                      <View style={styles.portionBadgeRow}>
                        <View style={[styles.defaultBadge, { backgroundColor: 'rgba(131, 245, 197, 0.12)', borderColor: 'rgba(131, 245, 197, 0.3)' }]}>
                          <Text style={[styles.defaultBadgeText, { color: colors.neonMint }]}>
                            Default: {formatQuantityWithUnit(item.default_quantity, item.default_unit)}
                          </Text>
                        </View>
                        <Text style={[styles.equivText, { color: colors.lavender }]}>
                          ({nutrients.grams_equivalent}g actual)
                        </Text>
                      </View>

                      <View style={styles.nutrientsRow}>
                        <Text style={[styles.nutText, { color: colors.text }]}>
                          {nutrients.calories_kcal} kcal
                        </Text>
                        <Text style={[styles.nutText, { color: colors.protein }]}>
                          • {nutrients.protein_g}g Pro
                        </Text>
                        <Text style={[styles.nutText, { color: colors.carbs }]}>
                          • {nutrients.carbs_g}g Carb
                        </Text>
                        <Text style={[styles.nutText, { color: colors.fat }]}>
                          • {nutrients.fat_g}g Fat
                        </Text>
                      </View>

                      {/* Instant Log Button with Neon Glow */}
                      <TouchableOpacity
                        activeOpacity={0.84}
                        style={[styles.instantLogBtn, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
                        onPress={async () => {
                          await logDefaultFoodQuick(item, 'breakfast');
                          showToast({
                            message: `Logged ${formatQuantityWithUnit(item.default_quantity, item.default_unit)} of ${food.name}!`,
                            type: 'success',
                          });
                        }}
                      >
                        <Zap size={15} color="#FFF" style={{ marginRight: 6 }} />
                        <Text style={styles.instantLogText}>
                          Instant Log ({formatQuantityWithUnit(item.default_quantity, item.default_unit)})
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </GlassCard>
              );
            })}
          </View>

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
  addBar: {
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  list: {
    paddingHorizontal: 16,
  },
  itemCard: {
    marginVertical: 7,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  foodBrief: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  foodImg: {
    width: 44,
    height: 44,
    borderRadius: 14,
    marginRight: 10,
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  prepState: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  displaySection: {
    marginTop: 10,
  },
  portionBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  defaultBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  defaultBadgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  equivText: {
    fontSize: 12,
    marginLeft: 8,
    fontWeight: '600',
  },
  nutrientsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  nutText: {
    fontSize: 13,
    fontWeight: '700',
    marginRight: 6,
  },
  instantLogBtn: {
    marginTop: 12,
    paddingVertical: 11,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  instantLogText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 0.2,
  },
  editSection: {
    marginTop: 10,
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  unitLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  unitSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  unitChip: {
    paddingVertical: 6,
    paddingHorizontal: 9,
    borderRadius: 8,
    marginRight: 4,
    marginBottom: 4,
  },
});
