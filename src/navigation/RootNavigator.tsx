import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TabNavigator } from './TabNavigator';
import { MyDailyFoodsScreen } from '../screens/food/MyDailyFoodsScreen';
import { MealRoutineTemplatesScreen } from '../screens/food/MealRoutineTemplatesScreen';
import { AiScannerScreen } from '../screens/scanner/AiScannerScreen';

export type RootStackParamList = {
  MainTabs: undefined;
  MyDailyFoods: undefined;
  MealRoutineTemplates: undefined;
  AiScannerModal: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen
        name="MyDailyFoods"
        component={MyDailyFoodsScreen}
        options={{
          headerShown: true,
          title: 'My Daily Foods',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="MealRoutineTemplates"
        component={MealRoutineTemplatesScreen}
        options={{
          headerShown: true,
          title: 'My Meal Routines',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="AiScannerModal"
        component={AiScannerScreen}
        options={{
          presentation: 'modal',
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
};
