import React from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Compass, Camera, TrendingUp, User, Sparkles } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { HomeScreen } from '../screens/home/HomeScreen';
import { FoodDiscoveryScreen } from '../screens/food/FoodDiscoveryScreen';
import { AiScannerScreen } from '../screens/scanner/AiScannerScreen';
import { ProgressScreen } from '../screens/progress/ProgressScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';

const Tab = createBottomTabNavigator();

// Prominent Elevated Center (+) AI Scan Button
const CustomTabBarScanButton: React.FC<{ onPress?: () => void }> = ({ onPress }) => {
  const { colors, isDark } = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      style={styles.scanButtonOuter}
      onPress={onPress}
    >
      <View
        style={[
          styles.scanButtonGlowRing,
          {
            backgroundColor: isDark ? 'rgba(121, 85, 232, 0.25)' : 'rgba(121, 85, 232, 0.15)',
            borderColor: colors.neonMint + '50',
          },
        ]}
      >
        <LinearGradient
          colors={['#83F5C5', '#7955E8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.scanButtonInner}
        >
          <Camera size={26} color="#100B24" strokeWidth={2.5} />
        </LinearGradient>
      </View>
    </TouchableOpacity>
  );
};

export const TabNavigator: React.FC = () => {
  const { colors, isDark } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: Platform.OS === 'ios' ? 24 : 16,
          left: 16,
          right: 16,
          backgroundColor: isDark ? 'rgba(20, 13, 44, 0.92)' : 'rgba(255, 255, 255, 0.95)',
          borderTopColor: 'transparent',
          borderWidth: 1,
          borderColor: colors.tabBarBorder,
          borderRadius: 28,
          height: 68,
          paddingBottom: 8,
          paddingTop: 8,
          elevation: 12,
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.35,
          shadowRadius: 16,
        },
        tabBarActiveTintColor: colors.neonMint,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '800',
          letterSpacing: 0.2,
        },
      }}
    >
      {/* 1. HOME */}
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? styles.activeIconWrap : null}>
              <Home size={21} color={color} />
            </View>
          ),
        }}
      />

      {/* 2. DISCOVER */}
      <Tab.Screen
        name="FoodTab"
        component={FoodDiscoveryScreen}
        options={{
          tabBarLabel: 'Discover',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? styles.activeIconWrap : null}>
              <Compass size={21} color={color} />
            </View>
          ),
        }}
      />

      {/* 3. CENTER PROMINENT SCAN */}
      <Tab.Screen
        name="AddTab"
        component={AiScannerScreen}
        options={{
          tabBarLabel: '',
          tabBarButton: (props) => (
            <CustomTabBarScanButton onPress={props.onPress as any} />
          ),
        }}
      />

      {/* 4. PROGRESS */}
      <Tab.Screen
        name="ProgressTab"
        component={ProgressScreen}
        options={{
          tabBarLabel: 'Progress',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? styles.activeIconWrap : null}>
              <TrendingUp size={21} color={color} />
            </View>
          ),
        }}
      />

      {/* 5. PROFILE */}
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? styles.activeIconWrap : null}>
              <User size={21} color={color} />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  scanButtonOuter: {
    top: -22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanButtonGlowRing: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  scanButtonInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeIconWrap: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
});
