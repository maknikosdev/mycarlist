import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField, ChipSelector } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton } from '../components/UI';
import { getReminderTypes, getLeadTimeOptions } from '../data/constants';
import { toNumber } from '../utils/calculations';

export default function ReminderFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { activeVehicle, reminders, addReminder, updateReminder, removeReminder } = useVehicles();
  const reminderId = route.params?.reminderId;
  // Μετά την "Ολοκλήρωση" μιας υπενθύμισης, το RemindersScreen στέλνει εδώ
  // τα στοιχεία της (τίτλος, τύπος, lead time, σημειώσεις) ώστε να ανοίγει
  // κατευθείαν μια νέα φόρμα με τα ίδια στοιχεία — μένει μόνο η νέα ημερομηνία.
  const prefill = route.params?.prefill;
  const existing = reminders.find((r) => r.id === reminderId);
  const source = existing || prefill;
  const leadTimeOptions = getLeadTimeOptions(t);

  const initialLeadKey = source
    ? leadTimeOptions.some((o) => o.key === String(source.leadTimeDays))
      ? String(source.leadTimeDays)
      : 'custom'
    : '7';

  const [title, setTitle] = useState(source?.title || '');
  const [targetDate, setTargetDate] = useState(existing?.targetDate ? existing.targetDate.slice(0, 10) : '');
  const [reminderType, setReminderType] = useState(source?.reminderType || 'expiry');
  const [leadTimeKey, setLeadTimeKey] = useState(initialLeadKey);
  const [customDays, setCustomDays] = useState(
    source && initialLeadKey === 'custom' ? String(source.leadTimeDays) : ''
  );
  const [notes, setNotes] = useState(existing?.notes || '');

  const save = () => {
    if (!title.trim() || !targetDate) {
      Alert.alert(t('reminders.missingTitle'), t('reminders.missingMessage'));
      return;
    }
    const leadTimeDays = leadTimeKey === 'custom' ? (toNumber(customDays) || 7) : Number(leadTimeKey);
    const payload = { title: title.trim(), targetDate, reminderType, leadTimeDays, notes };
    if (existing) updateReminder(existing.id, payload);
    else addReminder(activeVehicle.id, payload);
    navigation.goBack();
  };

  const remove = () => {
    Alert.alert(t('reminders.deleteReminder'), t('reminders.deleteConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => { removeReminder(existing.id); navigation.goBack(); } },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            title={existing ? t('reminders.editTitle') : prefill ? t('reminders.renewTitle') : t('reminders.newTitle')}
            right={<IconButton icon="close" onPress={() => navigation.goBack()} />}
          />

          <TextField label={t('reminders.titleField')} value={title} onChangeText={setTitle} placeholder={t('reminders.titlePh')} />
          <TextField label={t('common.date')} value={targetDate} onChangeText={setTargetDate} placeholder="YYYY-MM-DD" />

          <ChipSelector label={t('reminders.notifyType')} options={getReminderTypes(t)} value={reminderType} onChange={setReminderType} />
          <Text style={[styles.hint, { color: colors.textMuted }]}>
            {reminderType === 'check' ? t('reminders.hintCheck') : t('reminders.hintExpiry')}
          </Text>

          <ChipSelector label={t('expiryShared.notifyBefore')} options={leadTimeOptions} value={leadTimeKey} onChange={setLeadTimeKey} />
          {leadTimeKey === 'custom' ? (
            <TextField
              label={t('expiryShared.daysBefore')}
              value={customDays}
              onChangeText={setCustomDays}
              keyboardType="number-pad"
              placeholder={t('expiryShared.daysBeforePh')}
            />
          ) : null}

          <TextField label={t('common.notes')} value={notes} onChangeText={setNotes} multiline placeholder={t('common.notesPlaceholder')} />

          <PrimaryButton title={existing ? t('common.save') : t('common.add')} icon="checkmark" onPress={save} />
          {existing ? (
            <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
              <Text style={{ color: colors.danger, fontWeight: '700' }}>{t('reminders.deleteReminder')}</Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  hint: { fontSize: 12, marginTop: -8, marginBottom: 16, marginLeft: 2 },
  deleteBtn: { alignItems: 'center', marginTop: 18, padding: 10 },
});
