import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ServiceScreen from '../screens/ServiceScreen';
import ServiceFormScreen from '../screens/ServiceFormScreen';
import ServiceRulesScreen from '../screens/ServiceRulesScreen';
import ServiceRuleFormScreen from '../screens/ServiceRuleFormScreen';
import PartsScreen from '../screens/PartsScreen';
import VehicleFormScreen from '../screens/VehicleFormScreen';

const Stack = createNativeStackNavigator();

export default function ServiceStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ServiceList" component={ServiceScreen} />
      <Stack.Screen name="ServiceForm" component={ServiceFormScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="ServiceRules" component={ServiceRulesScreen} />
      <Stack.Screen name="ServiceRuleForm" component={ServiceRuleFormScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Parts" component={PartsScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="VehicleForm" component={VehicleFormScreen} options={{ presentation: 'modal' }} />
    </Stack.Navigator>
  );
}
