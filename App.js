import 'react-native-gesture-handler';
import React, { useCallback } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { LanguageProvider } from './src/i18n/LanguageContext';
import { VehicleProvider, useVehicles } from './src/context/VehicleContext';
import BottomTabs from './src/navigation/BottomTabs';

// Το native splash screen του Android (SDK 52+) περιορίζει σκόπιμα το logo σε
// ένα μικρό "εικονίδιο" (~288px, όριο του ίδιου του λειτουργικού — δεν
// παρακάμπτεται μέσω ρυθμίσεων). Για να έχουμε πλήρους οθόνης splash χωρίς
// αυτόν τον περιορισμό, κρύβουμε το native splash όσο πιο γρήγορα γίνεται και
// δείχνουμε αμέσως το ΔΙΚΟ ΜΑΣ πλήρους οθόνης splash μέσα από React (η
// εικόνα CustomSplash παρακάτω), όσο φορτώνουν τα δεδομένα της εφαρμογής.
SplashScreen.preventAutoHideAsync().catch(() => {});

const SPLASH_BG = '#FFFFFF';

function CustomSplash() {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: SPLASH_BG }]}>
      <Image
        source={require('./assets/splash.png')}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
    </View>
  );
}

function AppContent() {
  const { ready } = useVehicles();
  if (!ready) return <CustomSplash />;
  return <BottomTabs />;
}

function Root() {
  const { colors, mode } = useTheme();

  // Μόλις γίνει layout το πρώτο frame (το δικό μας CustomSplash ή η
  // εφαρμογή), κρύβουμε αμέσως το native splash — η μετάβαση είναι αόρατη
  // γιατί το φόντο ταιριάζει ακριβώς (SPLASH_BG = backgroundColor στο app.json).
  const onLayoutRootView = useCallback(async () => {
    await SplashScreen.hideAsync();
  }, []);

  const navTheme = {
    ...(mode === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      ...(mode === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} onLayout={onLayoutRootView}>
      <NavigationContainer theme={navTheme}>
        <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
        <VehicleProvider>
          <AppContent />
        </VehicleProvider>
      </NavigationContainer>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <ThemeProvider>
          <Root />
        </ThemeProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
