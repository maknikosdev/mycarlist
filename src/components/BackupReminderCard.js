import React, { useEffect, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import Card from './Card';
import { ChipSelector } from './FormField';
import { getBackupSettings, setBackupInterval, subscribeBackup } from '../utils/backupReminder';

// Κάρτα για τις Ρυθμίσεις: πότε έγινε το τελευταίο backup + πόσο συχνά να υπενθυμίζει.
export default function BackupReminderCard() {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    let alive = true;
    getBackupSettings().then((s) => alive && setSettings(s));
    const unsub = subscribeBackup((s) => alive && setSettings(s));
    return () => {
      alive = false;
      unsub();
    };
  }, []);

  if (!settings) return null;

  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
  const options = [
    { key: 0, label: t('backup.off') },
    { key: 30, label: t('backup.monthly') },
    { key: 90, label: t('backup.quarterly') },
  ];
  const last = settings.lastBackupAt
    ? t('backup.lastBackup', { date: new Date(settings.lastBackupAt).toLocaleDateString(dateLocale) })
    : t('backup.neverBackedUp');

  return (
    <Card>
      <Text style={[styles.title, { color: colors.text }]}>{t('backup.title')}</Text>
      <Text style={[styles.helper, { color: colors.textMuted }]}>{t('backup.helper')}</Text>
      <Text style={[styles.last, { color: settings.lastBackupAt ? colors.text : colors.warning }]}>{last}</Text>
      <ChipSelector options={options} value={settings.intervalDays} onChange={(d) => setBackupInterval(d)} />
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 14, fontWeight: '800', marginBottom: 6 },
  helper: { fontSize: 12, lineHeight: 17, marginBottom: 10 },
  last: { fontSize: 13, fontWeight: '700', marginBottom: 12 },
});
