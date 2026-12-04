import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Droplet, Plus } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { GlassCard } from '../common/GlassCard';
import { Input } from '../common/Input';
import { Button } from '../common/Button';

interface HydrationCardProps {
  consumedMl: number;
  targetMl: number;
  onAddWater: (amountMl: number) => void;
}

export const HydrationCard: React.FC<HydrationCardProps> = ({
  consumedMl,
  targetMl,
  onAddWater,
}) => {
  const { colors, isDark } = useTheme();
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customAmount, setCustomAmount] = useState('');

  const ratio = Math.min(consumedMl / (targetMl || 1), 1);
  const percent = Math.round(ratio * 100);

  const handleCustomAdd = () => {
    const parsed = parseInt(customAmount, 10);
    if (!isNaN(parsed) && parsed > 0) {
      onAddWater(parsed);
      setCustomAmount('');
      setShowCustomModal(false);
    }
  };

  return (
    <GlassCard style={styles.card} glowColor={colors.waterGlow} variant="accentGlow">
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={[styles.iconWrap, { backgroundColor: colors.waterBg, shadowColor: colors.water }]}>
            <Droplet size={20} color={colors.water} />
          </View>
          <View style={styles.titleTextWrap}>
            <Text style={[styles.title, { color: colors.text }]}>Hydration Command</Text>
            <Text style={[styles.sub, { color: colors.lavender }]}>
              {consumedMl.toLocaleString()} / {targetMl.toLocaleString()} ml
            </Text>
          </View>
        </View>
        <View style={[styles.percentBadge, { backgroundColor: colors.waterBg }]}>
          <Text style={[styles.percentText, { color: colors.water }]}>{percent}%</Text>
        </View>
      </View>

      {/* Glowing Water Bar */}
      <View style={[styles.track, { backgroundColor: isDark ? 'rgba(88, 217, 245, 0.12)' : '#E0F2FE' }]}>
        <LinearGradient
          colors={['#58D9F5', '#0284C7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.bar, { width: `${percent}%` }]}
        />
      </View>

      {/* Quick Add Buttons: +150ml, +250ml, +500ml, Custom */}
      <View style={styles.buttonsRow}>
        {[150, 250, 500].map((amt) => (
          <TouchableOpacity
            key={amt}
            activeOpacity={0.8}
            style={[styles.quickBtn, { backgroundColor: isDark ? 'rgba(42, 28, 84, 0.5)' : '#EDE8FD', borderColor: colors.border }]}
            onPress={() => onAddWater(amt)}
          >
            <Text style={[styles.quickText, { color: colors.text }]}>+{amt} ml</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.quickBtn,
            {
              backgroundColor: colors.waterBg,
              borderColor: colors.water + '50',
            },
          ]}
          onPress={() => setShowCustomModal(!showCustomModal)}
        >
          <Text style={[styles.quickText, { color: colors.water, fontWeight: '800' }]}>
            Custom
          </Text>
        </TouchableOpacity>
      </View>

      {/* Custom input toggle */}
      {showCustomModal && (
        <View style={styles.customContainer}>
          <Input
            placeholder="Enter ml (e.g. 350)"
            value={customAmount}
            onChangeText={setCustomAmount}
            keyboardType="numeric"
            style={{ flex: 1, marginRight: 8 }}
          />
          <Button
            title="Add"
            size="small"
            variant="accent"
            onPress={handleCustomAdd}
            style={{ height: 48, marginTop: 6 }}
          />
        </View>
      )}
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },
  titleTextWrap: {
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  sub: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  percentBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  percentText: {
    fontSize: 15,
    fontWeight: '900',
  },
  track: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 14,
  },
  bar: {
    height: '100%',
    borderRadius: 5,
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    marginHorizontal: 3,
  },
  quickText: {
    fontSize: 12,
    fontWeight: '700',
  },
  customContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
});
