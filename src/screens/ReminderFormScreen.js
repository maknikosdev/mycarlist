import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField, ChipSelector } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton } from '../components/UI';
import { REMINDER_TYPES, LEAD_TIME_OPTIONS } from '../data/constants';
import { toNumber } from '../utils/calculations';

export default function ReminderFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { activeVehicle, reminders, addReminder, updateReminder, removeReminder } = useVehicles();
  const reminderId = route.params?.reminderId;
  const existing = reminders.find((r) => r.id === reminderId);

  const initialLeadKey = existing
    ? LEAD_TIME_OPTIONS.some((o) => o.key === String(existing.leadTimeDays))
      ? String(existing.leadTimeDays)
      : 'custom'
    : '7';

  const [title, setTitle] = useState(existing?.title || '');
  const [targetDate, setTargetDate] = useState(existing?.targetDate ? existing.targetDate.slice(0, 10) : '');
  const [reminderType, setReminderType] = useState(existing?.reminderType || 'expiry');
  const [leadTimeKey, setLeadTimeKey] = useState(initialLeadKey);
  const [customDays, setCustomDays] = useState(
    existing && initialLeadKey === 'custom' ? String(existing.leadTimeDays) : ''
  );
  const [notes, setNotes] = useState(existing?.notes || '');

  const save = () => {
    if (!title.trim() || !targetDate) {
      Alert.alert('Λείπουν στοιχεία', 'Χρειάζεται τίτλος και ημερομηνία για να λειτουργήσει η υπενθύμιση.');
      return;
    }
    const leadTimeDays = leadTimeKey === 'custom' ? (toNumber(customDays) || 7) : Number(leadTimeKey);
    const payload = { title: title.trim(), targetDate, reminderType, leadTimeDays, notes };
    if (existing) updateReminder(existing.id, payload);
    else addReminder(activeVehicle.id, payload);
    navigation.goBack();
  };

  const remove = () => {
    Alert.alert('Διαγραφή υπενθύμισης', 'Θα σβήσει και η προγραμματισμένη ειδοποίηση. Συνέχεια;', [
      { text: 'Άκυρο', style: 'cancel' },
      { text: 'Διαγραφή', style: 'destructive', onPress: () => { removeReminder(existing.id); navigation.goBack(); } },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <ScreenHeader
          title={existing ? 'Επεξεργασία υπενθύμισης' : 'Νέα υπενθύμιση'}
          right={<IconButton icon="close" onPress={() => navigation.goBack()} />}
        />

        <TextField label="Τίτλος" value={title} onChangeText={setTitle} placeholder="π.χ. Αλλαγή λαδιών, Πληρωμή τελών κυκλοφορίας..." />
        <TextField label="Ημερομηνία" value={targetDate} onChangeText={setTargetDate} placeholder="YYYY-MM-DD" />

        <ChipSelector label="Τύπος ειδοποίησης" options={REMINDER_TYPES} value={reminderType} onChange={setReminderType} />
        <Text style={[styles.hint, { color: colors.textMuted }]}>
          {reminderType === 'check'
            ? 'Η ειδοποίηση θα λέει ότι χρειάζεται έλεγχος/ενέργεια.'
            : 'Η ειδοποίηση θα λέει ότι κάτι λήγει σε αυτή την ημερομηνία.'}
        </Text>

        <ChipSelector label="Ειδοποίηση πριν από" options={LEAD_TIME_OPTIONS} value={leadTimeKey} onChange={setLeadTimeKey} />
        {leadTimeKey === 'custom' ? (
          <TextField
            label="Ημέρες πριν"
            value={customDays}
            onChangeText={setCustomDays}
            keyboardType="number-pad"
            placeholder="π.χ. 3"
          />
        ) : null}

        <TextField label="Σημειώσεις" value={notes} onChangeText={setNotes} multiline placeholder="Προαιρετικά..." />

        <PrimaryButton title={existing ? 'Αποθήκευση' : 'Προσθήκη'} icon="checkmark" onPress={save} />
        {existing ? (
          <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
            <Text style={{ color: colors.danger, fontWeight: '700' }}>Διαγραφή υπενθύμισης</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  hint: { fontSize: 12, marginTop: -8, marginBottom: 16, marginLeft: 2 },
  deleteBtn: { alignItems: 'center', marginTop: 18, padding: 10 },
});
