import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Switch, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { ScreenHeader, ListItem } from '../components/UI';
import { ChipSelector } from '../components/FormField';
import Card from '../components/Card';
import BackupReminderCard from '../components/BackupReminderCard';
import { getUnitSystems } from '../data/constants';
import { exportAllData, importAllData, resetAllData } from '../utils/storage';
import { exportVehiclePdf } from '../utils/pdfReport';
import { openBatteryOptimizationSettings } from '../utils/notifications';

const LANGUAGE_OPTIONS = [
  { key: 'el', label: 'Ελληνικά' },
  { key: 'en', label: 'English' },
];

export default function SettingsScreen({ navigation }) {
  const { colors, mode, toggleMode } = useTheme();
  const { t, language, setLanguage } = useLanguage();
  const {
    units, setUnits, reloadFromStorage,
    activeVehicle, byVehicle,
    fuelEntries, serviceEntries, tireEntries, kteoEntries, emissionsEntries, insuranceEntries, documentEntries,
  } = useVehicles();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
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
        Alert.alert(t('settings.backup'), path);
      }
    } catch (e) {
      Alert.alert(t('common.cancel'), t('settings.backupError'));
    }
    setBusy(false);
  };

  const restore = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/json' });
      if (result.canceled) return;
      const content = await FileSystem.readAsStringAsync(result.assets[0].uri);
      const data = JSON.parse(content);
      Alert.alert(t('settings.restoreTitle'), t('settings.restoreMessage'), [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('settings.restore'),
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            await importAllData(data);
            await reloadFromStorage();
            setBusy(false);
            Alert.alert(t('settings.done'), t('settings.dataRestored'));
          },
        },
      ]);
    } catch (e) {
      Alert.alert(t('settings.title'), t('settings.restoreError'));
    }
  };

  const exportPdf = async () => {
    if (!activeVehicle) {
      Alert.alert(t('settings.pdfReport'), t('dashboard.noVehicleTitle'));
      return;
    }
    setBusy(true);
    try {
      await exportVehiclePdf({
        vehicle: activeVehicle,
        fuelEntries: byVehicle(fuelEntries),
        serviceEntries: byVehicle(serviceEntries),
        tireEntries: byVehicle(tireEntries),
        kteoEntries: byVehicle(kteoEntries),
        emissionsEntries: byVehicle(emissionsEntries),
        insuranceEntries: byVehicle(insuranceEntries),
        documentEntries: byVehicle(documentEntries),
        t,
        dateLocale,
      });
    } catch (e) {
      Alert.alert(t('settings.pdfReport'), t('settings.pdfReportError'));
    }
    setBusy(false);
  };

  const fixBatteryOptimization = async () => {
    const ok = await openBatteryOptimizationSettings();
    if (!ok) {
      Alert.alert(t('settings.batteryOptimization'), t('settings.batteryOptimizationError'));
    }
  };

  const resetData = () => {
    Alert.alert(
      t('settings.resetTitle'),
      t('settings.resetMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('settings.resetConfirm'),
          style: 'destructive',
          onPress: async () => {
            await resetAllData();
            await reloadFromStorage();
            Alert.alert(t('settings.done'), t('settings.allDataDeleted'));
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <ScreenHeader title={t('settings.title')} />

        <Card>
          <View style={styles.themeRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name={mode === 'dark' ? 'moon' : 'sunny'} size={20} color={colors.primary} style={{ marginRight: 10 }} />
              <Text style={{ color: colors.text, fontWeight: '600', fontSize: 15 }}>
                {mode === 'dark' ? t('settings.darkMode') : t('settings.lightMode')}
              </Text>
            </View>
            <Switch
              value={mode === 'dark'}
              onValueChange={toggleMode}
              trackColor={{ true: colors.primary }}
              accessibilityRole="switch"
              accessibilityLabel={mode === 'dark' ? t('settings.darkMode') : t('settings.lightMode')}
              accessibilityState={{ checked: mode === 'dark' }}
            />
          </View>
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings.language')}</Text>
          <ChipSelector options={LANGUAGE_OPTIONS} value={language} onChange={setLanguage} />
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings.units')}</Text>
          <ChipSelector options={getUnitSystems(t)} value={units} onChange={setUnits} />
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings.dataSection')}</Text>
          <Text style={[styles.helperText, { color: colors.textMuted }]}>{t('settings.dataHelper')}</Text>
          <ListItem icon="cloud-upload-outline" title={t('settings.backup')} subtitle={t('settings.backupSubtitle')} onPress={backup} />
          <ListItem icon="cloud-download-outline" title={t('settings.restore')} subtitle={t('settings.restoreSubtitle')} onPress={restore} />
          <ListItem icon="document-text-outline" title={t('settings.pdfReport')} subtitle={t('settings.pdfReportSubtitle')} onPress={exportPdf} />
          <ListItem icon="trash-outline" iconColor={colors.danger} title={t('settings.reset')} onPress={resetData} />
        </Card>

        <BackupReminderCard />

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings.notificationsSection')}</Text>
          <ListItem icon="alarm-outline" title={t('settings.myReminders')} subtitle={t('settings.myRemindersSubtitle')} onPress={() => navigation.navigate('DashboardTab', { screen: 'Reminders' })} />
          <ListItem icon="notifications-outline" title={t('settings.notificationCenter')} onPress={() => navigation.navigate('DashboardTab', { screen: 'Notifications' })} />
          {Platform.OS === 'android' && (
            <ListItem
              icon="battery-charging-outline"
              title={t('settings.batteryOptimization')}
              subtitle={t('settings.batteryOptimizationSubtitle')}
              onPress={fixBatteryOptimization}
            />
          )}
          <ListItem icon="help-circle-outline" title={t('settings.help')} onPress={() => navigation.navigate('DashboardTab', { screen: 'Help' })} />
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings.infoSection')}</Text>
          <ListItem icon="information-circle-outline" title={t('settings.appVersion')} subtitle="MyCarList 1.2.0" />
          <ListItem
            icon="shield-outline"
            title={t('settings.privacyPolicy')}
            onPress={() => Alert.alert(t('settings.privacyPolicy'), t('settings.privacyPolicyText'))}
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
