import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';

export const Toast: React.FC = () => {
  const { toast, hideToast } = useToast();
  const { colors, isDark } = useTheme();

  if (!toast) return null;

  return (
    <View style={styles.container} pointerEvents="box-none">
      <View
        style={[
          styles.toast,
          {
            backgroundColor: isDark ? 'rgba(27, 18, 56, 0.94)' : '#FFFFFF',
            borderColor: colors.neonMint + '80',
            shadowColor: colors.neonMint,
          },
        ]}
      >
        <Text style={[styles.message, { color: colors.text }]} numberOfLines={2}>
          {toast.message}
        </Text>
        {toast.onAction && toast.actionLabel && (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              toast.onAction?.();
              hideToast();
            }}
            style={[styles.actionBtn, { backgroundColor: colors.neonMint }]}
          >
            <Text style={styles.actionText}>{toast.actionLabel}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 96,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 9999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 8,
    width: '100%',
    maxWidth: 450,
  },
  message: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
    marginRight: 12,
  },
  actionBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  actionText: {
    color: '#100B24',
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 0.4,
  },
});
