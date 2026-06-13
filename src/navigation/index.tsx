// ─── Root navigator — switches between Onboarding and Main app ────────────
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '../hooks/useAppDispatch';
import { Colors } from '../utils/theme';

import { OnboardingScreen } from '../screens/OnboardingScreen';
import { MapScreen } from '../screens/MapScreen';
import { ReportScreen } from '../screens/ReportScreen';
import { PredictionsScreen } from '../screens/PredictionsScreen';

import type { RootStackParamList, MainTabParamList } from '../types';

const RootStack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textTertiary,
        tabBarStyle: {
          borderTopWidth: 0.5,
          borderTopColor: Colors.border,
          backgroundColor: Colors.surface,
          paddingBottom: 4,
          height: 60,
        },
        tabBarLabelStyle: { fontSize: 11, marginBottom: 2 },
        tabBarIcon: ({ focused, color }) => {
          const icons: Record<string, [string, string]> = {
            Map:         ['map', 'map-outline'],
            Report:      ['radio-button-on', 'radio-button-on-outline'],
            Predictions: ['time', 'time-outline'],
          };
          const [active, inactive] = icons[route.name] ?? ['help', 'help-outline'];
          return <Ionicons name={(focused ? active : inactive) as any} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Map" component={MapScreen} options={{ title: 'Map' }} />
      <Tab.Screen name="Report" component={ReportScreen} options={{ title: 'Report' }} />
      <Tab.Screen name="Predictions" component={PredictionsScreen} options={{ title: 'Forecast' }} />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { user, token } = useAppSelector((s) => s.auth);
  const isAuthenticated = !!(token && user?.neighbourhood);

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <RootStack.Screen name="Main" component={MainTabs} />
        ) : (
          <RootStack.Screen name="Onboarding" component={OnboardingScreen} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
