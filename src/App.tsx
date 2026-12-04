import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { NutritionProvider } from './context/NutritionContext';
import { ToastProvider } from './context/ToastContext';
import { RootNavigator } from './navigation/RootNavigator';
import { Toast } from './components/common/Toast';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <NutritionProvider>
            <ToastProvider>
              <NavigationContainer>
                <RootNavigator />
                <Toast />
              </NavigationContainer>
            </ToastProvider>
          </NutritionProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
