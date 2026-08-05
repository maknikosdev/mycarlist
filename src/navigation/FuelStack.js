import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import FuelScreen from '../screens/FuelScreen';
import FuelFormScreen from '../screens/FuelFormScreen';
import VehicleFormScreen from '../screens/VehicleFormScreen';

const Stack = createNativeStackNavigator();

export default function FuelStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="FuelList" component={FuelScreen} />
      <Stack.Screen name="FuelForm" component={FuelFormScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="VehicleForm" component={VehicleFormScreen} options={{ presentation: 'modal' }} />
    </Stack.Navigator>
  );
}
