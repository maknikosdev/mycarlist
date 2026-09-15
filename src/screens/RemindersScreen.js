import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { sortByDateAsc, daysUntil } from '../utils/calculations';
import { ScreenHeader, EmptyState, ListItem, IconButton } from '../components/UI';
import { getLeadTimeOptions, getReminderTypes } from '../data/constants';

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
  const { t, language } = useLanguage();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
  const { activeVehicle, byVehicle, reminders, removeReminder } = useVehicles();
  const list = useMemo(() => sortByDateAsc(byVehicle(reminders), 'targetDate'), [reminders, activeVehicle]);
  const leadTimeOptions = getLeadTimeOptions(t);
  const reminderTypes = getReminderTypes(t);

  // Ολοκλήρωση υπενθύμισης: σβήνει την τρέχουσα (μαζί με την προγραμματισμένη
  // ειδοποίηση) και προαιρετικά ανοίγει νέα φόρμα προσυμπληρωμένη με τα ίδια
  // στοιχεία, ώστε ο χρήστης να βάλει μόνο τη νέα ημερομηνία.
  const complete = (item) => {
    Alert.alert(t('reminders.completeConfirmTitle'), t('reminders.completeConfirmMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('reminders.completeOnly'), onPress: () => removeReminder(item.id) },
      {
        text: t('reminders.completeAndNext'),
        onPress: () => {
          removeReminder(item.id);
          navigation.navigate('ReminderForm', {
            prefill: {
              title: item.title,
              reminderType: item.reminderType,
              leadTimeDays: item.leadTimeDays,
              notes: item.notes,
            },
          });
        },
      },
    ]);
  };

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          <EmptyState icon="alarm-outline" title={t('common.addFirstVehicle')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader
          title={t('reminders.title')}
          subtitle={t('reminders.subtitle')}
          right={<IconButton icon="add-circle" size={30} onPress={() => navigation.navigate('ReminderForm')} />}
        />
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={
            <EmptyState
              icon="alarm-outline"
              title={t('reminders.emptyTitle')}
              message={t('reminders.emptyMessage')}
            />
          }
          renderItem={({ item }) => {
            const st = statusFor(item.targetDate, Number(item.leadTimeDays || 7));
            const d = daysUntil(item.targetDate);
            const typeLabel = reminderTypes.find((rt) => rt.key === item.reminderType)?.label || '';
            const leadLabel =
              leadTimeOptions.find((o) => o.key === String(item.leadTimeDays))?.label ||
              t('reminders.daysBeforeFallback', { n: item.leadTimeDays });
            return (
              <ListItem
                icon={item.reminderType === 'check' ? 'construct-outline' : 'time-outline'}
                iconColor={
                  { expired: colors.danger, urgent: colors.danger, soon: colors.warning, ok: colors.success, none: colors.primary }[st]
                }
                title={item.title}
                subtitle={[
                  new Date(item.targetDate).toLocaleDateString(dateLocale),
                  d !== null ? (d >= 0 ? t('reminders.inDays', { n: d }) : t('reminders.passed')) : null,
                  `${typeLabel} • ${t('reminders.notifyLabel', { lead: leadLabel })}`,
                ]
                  .filter(Boolean)
                  .join(' • ')}
                onPress={() => navigation.navigate('ReminderForm', { reminderId: item.id })}
                right={
                  <TouchableOpacity
                    onPress={() => complete(item)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    style={{ paddingLeft: 8 }}
                  >
                    <Ionicons name="checkmark-circle-outline" size={26} color={colors.success} />
                  </TouchableOpacity>
                }
              />
            );
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1 }, container: { flex: 1, padding: 20 } });
