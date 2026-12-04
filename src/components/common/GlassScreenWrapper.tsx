import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

interface GlassScreenWrapperProps {
  children: React.ReactNode;
}

const { width } = Dimensions.get('window');

/**
 * Ambient futuristic background with deep purple atmospheric lighting & soft glow orbs
 */
export const GlassScreenWrapper: React.FC<GlassScreenWrapperProps> = ({ children }) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Background Gradient */}
      <LinearGradient
        colors={
          isDark
            ? ['#100B24', '#1B1238', '#140D2E', '#100B24']
            : ['#F7F4FF', '#EDE8FD', '#F7F4FF']
        }
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Ambient Top Violet Glow Sphere */}
      {isDark && (
        <>
          <View
            style={[
              styles.ambientGlowTop,
              { backgroundColor: 'rgba(121, 85, 232, 0.18)' },
            ]}
          />
          <View
            style={[
              styles.ambientGlowCenter,
              { backgroundColor: 'rgba(131, 245, 197, 0.08)' },
            ]}
          />
        </>
      )}

      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  ambientGlowTop: {
    position: 'absolute',
    top: -100,
    alignSelf: 'center',
    width: width * 1.2,
    height: 380,
    borderRadius: width,
    transform: [{ scaleX: 1.3 }],
    filter: 'blur(70px)',
  },
  ambientGlowCenter: {
    position: 'absolute',
    top: 280,
    right: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    filter: 'blur(80px)',
  },
});
