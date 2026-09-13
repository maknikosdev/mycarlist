import 'react-native-gesture-handler';
import React, { useCallback, useEffect, useState } from 'react';
import { View, Image, StyleSheet, Dimensions } from 'react-native';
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
const MIN_SPLASH_DURATION_MS = 1000; // ελάχιστος χρόνος εμφάνισης του splash

// Το logo καταλαμβάνει το 85% του πλάτους της οθόνης, χωρίς να κόβεται ποτέ
// (resizeMode="contain"), σε αντίθεση με το native splash που το περιορίζει
// μέσα σε κύκλο.
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const LOGO_SIZE = SCREEN_WIDTH * 0.85;

function CustomSplash() {
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: SPLASH_BG, alignItems: 'center', justifyContent: 'center' },
      ]}
    >
      <Image
        source={require('./assets/splash.png')}
        style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
        resizeMode="contain"
      />
    </View>
  );
}

function AppContent() {
  const { ready } = useVehicles();
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), MIN_SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!ready || !minTimeElapsed) return <CustomSplash />;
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
