import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Switch, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useVehicles } from '../context/VehicleContext';
import { ScreenHeader, ListItem } from '../components/UI';
import { ChipSelector } from '../components/FormField';
import Card from '../components/Card';
import { UNIT_SYSTEMS } from '../data/constants';
import { exportAllData, importAllData, resetAllData } from '../utils/storage';
import { openExactAlarmSettings } from '../utils/notifications';

export default function SettingsScreen({ navigation }) {
  const { colors, mode, toggleMode } = useTheme();
  const { units, setUnits, reloadFromStorage } = useVehicles();
  const [busy, setBusy] = useState(false);

  const backup = async () => {
    setBusy(true);
    try {
      const data = await exportAllData();
      const path = FileSystem.cacheDirectory + `mycarlist-backup-${Date.now()}.json`;
      await FileSystem.writeAsStringAsync(path, JSON.stringify(data));
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(path, { mimeType: 'application/json' });
      } else {
        Alert.alert('Αντίγραφο ασφαλείας', `Αποθηκεύτηκε στο: ${path}`);
      }
    } catch (e) {
      Alert.alert('Σφάλμα', 'Δεν ήταν δυνατή η δημιουργία αντιγράφου.');
    }
    setBusy(false);
  };

  const restore = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/json' });
      if (result.canceled) return;
      const content = await FileSystem.readAsStringAsync(result.assets[0].uri);
      const data = JSON.parse(content);
      Alert.alert('Επαναφορά δεδομένων', 'Θα αντικατασταθούν τα τρέχοντα δεδομένα σε αυτή τη συσκευή με όσα περιέχει το αρχείο. Συνέχεια;', [
        { text: 'Άκυρο', style: 'cancel' },
        {
          text: 'Επαναφορά',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            await importAllData(data);
            await reloadFromStorage();
            setBusy(false);
            Alert.alert('Ολοκληρώθηκε', 'Τα δεδομένα σου επαναφέρθηκαν.');
          },
        },
      ]);
    } catch (e) {
      Alert.alert('Σφάλμα', 'Το αρχείο δεν είναι έγκυρο αντίγραφο ασφαλείας.');
    }
  };

  const resetData = () => {
    Alert.alert(
      'Επαναφορά εργοστασιακών',
      'Θα διαγραφούν ΟΛΑ τα δεδομένα σου μόνιμα (οχήματα, καύσιμα, service κ.λπ.). Η ενέργεια δεν αναιρείται.',
      [
        { text: 'Άκυρο', style: 'cancel' },
        {
          text: 'Διαγραφή όλων',
          style: 'destructive',
          onPress: async () => {
            await resetAllData();
            await reloadFromStorage();
            Alert.alert('Ολοκληρώθηκε', 'Όλα τα δεδομένα διαγράφηκαν.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <ScreenHeader title="Ρυθμίσεις" />

        <Card>
          <View style={styles.themeRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name={mode === 'dark' ? 'moon' : 'sunny'} size={20} color={colors.primary} style={{ marginRight: 10 }} />
              <Text style={{ color: colors.text, fontWeight: '600', fontSize: 15 }}>
                {mode === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </Text>
            </View>
            <Switch value={mode === 'dark'} onValueChange={toggleMode} trackColor={{ true: colors.primary }} />
          </View>
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Μονάδες μέτρησης</Text>
          <ChipSelector options={UNIT_SYSTEMS} value={units} onChange={setUnits} />
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Δεδομένα & μεταφορά σε άλλη συσκευή</Text>
          <Text style={[styles.helperText, { color: colors.textMuted }]}>
            Η εφαρμογή είναι εντελώς offline — όλα τα δεδομένα σου μένουν μόνο σε αυτή τη
            συσκευή. Για να τα μεταφέρεις σε άλλο κινητό/tablet, φτιάξε ένα αντίγραφο
            ασφαλείας εδώ και κάνε "Επαναφορά" στη νέα συσκευή.
          </Text>
          <ListItem icon="cloud-upload-outline" title="Δημιουργία αντιγράφου ασφαλείας (.json)" subtitle="Το στέλνεις όπου θέλεις — email, Drive, κ.λπ." onPress={backup} />
          <ListItem icon="cloud-download-outline" title="Επαναφορά από αντίγραφο" subtitle="Επίλεξε το .json αρχείο που είχες φτιάξει" onPress={restore} />
          <ListItem icon="trash-outline" iconColor={colors.danger} title="Επαναφορά δεδομένων (διαγραφή όλων)" onPress={resetData} />
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Ειδοποιήσεις & Βοήθεια</Text>
          <ListItem icon="alarm-outline" title="Οι υπενθυμίσεις μου" subtitle="Πρόσθεσε δικές σου ειδοποιήσεις" onPress={() => navigation.navigate('DashboardTab', { screen: 'Reminders' })} />
          <ListItem icon="notifications-outline" title="Κέντρο ειδοποιήσεων" onPress={() => navigation.navigate('DashboardTab', { screen: 'Notifications' })} />
          {Platform.OS === 'android' ? (
            <>
              <ListItem
                icon="time-outline"
                title="Ενεργοποίηση ειδοποιήσεων ακριβείας"
                subtitle="Χρειάζεται μία φορά, αλλιώς οι ειδοποιήσεις μπορεί να καθυστερούν ή να μην έρχονται"
                onPress={openExactAlarmSettings}
              />
              <Text style={[styles.helperText, { color: colors.textMuted, marginTop: -4, marginBottom: 4 }]}>
                Από Android 13 και μετά, το λειτουργικό απαιτεί ξεχωριστή άδεια για ειδοποιήσεις σε
                ακριβή ώρα. Πάτα εδώ και ενεργοποίησε το "Alarms & reminders" / "Ειδοποιήσεις &
                Υπενθυμίσεις" για το MyCarList — χρειάζεται μόνο μία φορά.
              </Text>
            </>
          ) : null}
          <ListItem icon="help-circle-outline" title="Πώς λειτουργεί το MyCarList;" onPress={() => navigation.navigate('DashboardTab', { screen: 'Help' })} />
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Πληροφορίες</Text>
          <ListItem icon="information-circle-outline" title="Έκδοση εφαρμογής" subtitle="MyCarList 1.0.0" />
          <ListItem
            icon="shield-outline"
            title="Πολιτική απορρήτου"
            onPress={() =>
              Alert.alert(
                'Πολιτική Απορρήτου',
                'Το MyCarList είναι εντελώς offline. Όλα τα δεδομένα σου αποθηκεύονται μόνο σε αυτή τη συσκευή και δεν αποστέλλονται πουθενά. Η μόνη μεταφορά δεδομένων γίνεται όταν εσύ ο ίδιος φτιάξεις ή επαναφέρεις ένα αρχείο αντιγράφου ασφαλείας.'
              )
            }
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  sectionTitle: { fontSize: 14, fontWeight: '800', marginBottom: 8 },
  helperText: { fontSize: 12, lineHeight: 17, marginBottom: 12 },
  themeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
