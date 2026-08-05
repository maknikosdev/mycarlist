import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useVehicles } from '../context/VehicleContext';
import { sortByDateAsc, daysUntil } from '../utils/calculations';
import { ScreenHeader, EmptyState, ListItem, IconButton } from '../components/UI';
import { LEAD_TIME_OPTIONS, REMINDER_TYPES } from '../data/constants';

function statusFor(targetDate, leadTimeDays) {
  const d = daysUntil(targetDate);
  if (d === null) return 'none';
  if (d < 0) return 'expired';
  if (d <= Math.ceil(leadTimeDays / 3)) return 'urgent';
  if (d <= leadTimeDays) return 'soon';
  return 'ok';
}

export default function RemindersScreen({ navigation }) {
  const { colors } = useTheme();
  const { activeVehicle, byVehicle, reminders } = useVehicles();
  const list = useMemo(() => sortByDateAsc(byVehicle(reminders), 'targetDate'), [reminders, activeVehicle]);

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          <EmptyState icon="alarm-outline" title="Πρόσθεσε πρώτα ένα όχημα" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader
          title="Υπενθυμίσεις"
          subtitle="Φτιάξε τις δικές σου ειδοποιήσεις"
          right={<IconButton icon="add-circle" size={30} onPress={() => navigation.navigate('ReminderForm')} />}
        />
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={
            <EmptyState
              icon="alarm-outline"
              title="Δεν έχεις φτιάξει καμία υπενθύμιση"
              message='Πάτησε το "+" για να προσθέσεις κάτι που θέλεις να σου θυμίζει η εφαρμογή.'
            />
          }
          renderItem={({ item }) => {
            const st = statusFor(item.targetDate, Number(item.leadTimeDays || 7));
            const d = daysUntil(item.targetDate);
            const typeLabel = REMINDER_TYPES.find((t) => t.key === item.reminderType)?.label || '';
            const leadLabel =
              LEAD_TIME_OPTIONS.find((o) => o.key === String(item.leadTimeDays))?.label ||
              `${item.leadTimeDays} ημέρες πριν`;
            return (
              <ListItem
                icon={item.reminderType === 'check' ? 'construct-outline' : 'time-outline'}
                iconColor={
                  { expired: colors.danger, urgent: colors.danger, soon: colors.warning, ok: colors.success, none: colors.primary }[st]
                }
                title={item.title}
                subtitle={[
                  new Date(item.targetDate).toLocaleDateString('el-GR'),
                  d !== null ? (d >= 0 ? `σε ${d} ημέρες` : 'έχει περάσει') : null,
                  `${typeLabel} • ειδοποίηση: ${leadLabel}`,
                ]
                  .filter(Boolean)
                  .join(' • ')}
                onPress={() => navigation.navigate('ReminderForm', { reminderId: item.id })}
              />
            );
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1 }, container: { flex: 1, padding: 20 } });
