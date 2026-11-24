import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../screens/DashboardScreen';
import VehicleFormScreen from '../screens/VehicleFormScreen';
import TiresScreen from '../screens/TiresScreen';
import TireFormScreen from '../screens/TireFormScreen';
import { ExpiryListScreen, ExpiryFormScreen } from '../screens/ExpiryScreens';
import { InsuranceListScreen, InsuranceFormScreen } from '../screens/InsuranceScreens';
import DocumentsScreen from '../screens/DocumentsScreen';
import DocumentFormScreen from '../screens/DocumentFormScreen';
import RemindersScreen from '../screens/RemindersScreen';
import ReminderFormScreen from '../screens/ReminderFormScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import HelpScreen from '../screens/HelpScreen';
import CompareScreen from '../screens/CompareScreen';

const Stack = createNativeStackNavigator();

export default function DashboardStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="VehicleForm" component={VehicleFormScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Tires" component={TiresScreen} />
      <Stack.Screen name="TireForm" component={TireFormScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Kteo" component={ExpiryListScreen} initialParams={{ kind: 'kteo' }} />
      <Stack.Screen name="Emissions" component={ExpiryListScreen} initialParams={{ kind: 'emissions' }} />
      <Stack.Screen name="ExpiryForm" component={ExpiryFormScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Insurance" component={InsuranceListScreen} />
      <Stack.Screen name="InsuranceForm" component={InsuranceFormScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Documents" component={DocumentsScreen} />
      <Stack.Screen name="DocumentForm" component={DocumentFormScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Reminders" component={RemindersScreen} />
      <Stack.Screen name="ReminderForm" component={ReminderFormScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Help" component={HelpScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Compare" component={CompareScreen} />
    </Stack.Navigator>
  );
}
