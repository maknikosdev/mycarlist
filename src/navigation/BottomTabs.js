import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import DashboardStack from './DashboardStack';
import FuelStack from './FuelStack';
import ServiceStack from './ServiceStack';
import StatisticsScreen from '../screens/StatisticsScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const StatsStackNav = createNativeStackNavigator();
const SettingsStackNav = createNativeStackNavigator();

function StatisticsStack() {
  return (
    <StatsStackNav.Navigator screenOptions={{ headerShown: false }}>
      <StatsStackNav.Screen name="StatisticsMain" component={StatisticsScreen} />
    </StatsStackNav.Navigator>
  );
}

function SettingsStack() {
  return (
    <SettingsStackNav.Navigator screenOptions={{ headerShown: false }}>
      <SettingsStackNav.Screen name="SettingsMain" component={SettingsScreen} />
    </SettingsStackNav.Navigator>
  );
}

const TAB_ICONS = {
  DashboardTab: { active: 'home', inactive: 'home-outline' },
  FuelTab: { active: 'water', inactive: 'water-outline' },
  ServiceTab: { active: 'build', inactive: 'build-outline' },
  StatisticsTab: { active: 'stats-chart', inactive: 'stats-chart-outline' },
  SettingsTab: { active: 'settings', inactive: 'settings-outline' },
};

const TAB_KEY = {
  DashboardTab: 'nav.dashboard',
  FuelTab: 'nav.fuel',
  ServiceTab: 'nav.service',
  StatisticsTab: 'nav.statistics',
  SettingsTab: 'nav.settings',
};

export default function BottomTabs() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();

  // Χρησιμοποιούμε το πραγματικό safe-area inset της συσκευής (gesture bar ή
  // 3-κουμπιά πλοήγηση Android) αντί για σταθερή τιμή, ώστε το tab bar να μη
  // κόβεται ή κρύβεται πίσω από τα κουμπιά πλοήγησης του κινητού.
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'android' ? 10 : 0);
  const tabBarHeight = 56 + bottomInset;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          height: tabBarHeight,
          paddingBottom: bottomInset,
          paddingTop: 8,
        },
        tabBarLabel: t(TAB_KEY[route.name]),
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={focused ? TAB_ICONS[route.name].active : TAB_ICONS[route.name].inactive} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="DashboardTab" component={DashboardStack} />
      <Tab.Screen name="FuelTab" component={FuelStack} />
      <Tab.Screen name="ServiceTab" component={ServiceStack} />
      <Tab.Screen name="StatisticsTab" component={StatisticsStack} />
      <Tab.Screen name="SettingsTab" component={SettingsStack} />
    </Tab.Navigator>
  );
}
