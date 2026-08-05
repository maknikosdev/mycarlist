import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useVehicles } from '../context/VehicleContext';
import { ScreenHeader, EmptyState, ListItem, IconButton } from '../components/UI';
import { expiryStatus, daysUntil, latestMileage, kmSinceLast } from '../utils/calculations';

export default function NotificationsScreen({ navigation }) {
  const { colors } = useTheme();
  const {
    vehicles,
    fuelEntries,
    serviceEntries,
    tireEntries,
    kteoEntries,
    emissionsEntries,
    insuranceEntries,
    reminders,
  } = useVehicles();

  const items = useMemo(() => {
    const list = [];
    vehicles.forEach((v) => {
      const label = `${v.brand || (v.type === 'moto' ? 'Μηχανή' : 'Αυτοκίνητο')} ${v.model || ''}`.trim();
      const vFuel = fuelEntries.filter((e) => e.vehicleId === v.id);
      const vService = serviceEntries.filter((e) => e.vehicleId === v.id);
      const currentMileage = latestMileage(v, vFuel, vService);

      kteoEntries.filter((e) => e.vehicleId === v.id && e.expiry).forEach((e) => {
        list.push({ id: 'kteo-' + e.id, icon: 'checkmark-done-circle-outline', title: `ΚΤΕΟ — ${label}`, date: e.expiry });
      });
      emissionsEntries.filter((e) => e.vehicleId === v.id && e.expiry).forEach((e) => {
        list.push({ id: 'em-' + e.id, icon: 'cloud-outline', title: `Κάρτα καυσαερίων — ${label}`, date: e.expiry });
      });
      insuranceEntries.filter((e) => e.vehicleId === v.id && e.end).forEach((e) => {
        list.push({ id: 'ins-' + e.id, icon: 'shield-checkmark-outline', title: `Ασφάλεια — ${label}`, date: e.end });
      });
      tireEntries.filter((e) => e.vehicleId === v.id && e.expectedKm && e.mileage).forEach((e) => {
        const kmDriven = kmSinceLast(currentMileage, e.mileage);
        if (kmDriven !== null) {
          const remaining = Number(e.expectedKm) - kmDriven;
          if (remaining <= 2000) {
            list.push({
              id: 'tire-' + e.id,
              icon: 'ellipse-outline',
              title: `${v.type === 'moto' ? 'Λάστιχο' : 'Ελαστικά'} — ${label}`,
              subtitleOverride: remaining <= 0 ? 'Χρειάζεται αλλαγή' : `Απομένουν ~${remaining.toLocaleString('el-GR')} km`,
              status: remaining <= 0 ? 'urgent' : 'soon',
            });
          }
        }
      });
      serviceEntries
        .filter((e) => e.vehicleId === v.id && e.nextMode === 'date' && e.nextDate)
        .forEach((e) => {
          list.push({ id: 'svc-' + e.id, icon: 'build-outline', title: `Επόμενο service — ${label}`, date: e.nextDate });
        });

      reminders
        .filter((r) => r.vehicleId === v.id && r.targetDate)
        .forEach((r) => {
          const d = daysUntil(r.targetDate);
          if (d === null || d > Number(r.leadTimeDays || 7)) return; // δεν έχει μπει ακόμα στο παράθυρο ειδοποίησης
          const icon = r.reminderType === 'check' ? 'construct-outline' : 'time-outline';
          const status = d < 0 ? 'expired' : d <= Math.ceil(Number(r.leadTimeDays || 7) / 3) ? 'urgent' : 'soon';
          list.push({
            id: 'rem-' + r.id,
            icon,
            title: `${r.title} — ${label}`,
            date: r.targetDate,
            status,
          });
        });
    });

    return list
      .map((item) => ({
        ...item,
        status: item.status || (item.date ? expiryStatus(item.date) : 'none'),
        subtitle:
          item.subtitleOverride ||
          (item.date
            ? `${new Date(item.date).toLocaleDateString('el-GR')} ${
                daysUntil(item.date) >= 0 ? `(σε ${daysUntil(item.date)} ημέρες)` : '(έληξε)'
              }`
            : ''),
      }))
      .sort((a, b) => {
        const order = { expired: 0, urgent: 1, soon: 2, ok: 3, none: 4 };
        return order[a.status] - order[b.status];
      });
  }, [vehicles, fuelEntries, serviceEntries, tireEntries, kteoEntries, emissionsEntries, insuranceEntries, reminders]);

  const statusColor = (s) =>
    ({ expired: colors.danger, urgent: colors.danger, soon: colors.warning, ok: colors.success, none: colors.primary }[s]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader title="Κέντρο ειδοποιήσεων" right={<IconButton icon="close" onPress={() => navigation.goBack()} />} />
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={<EmptyState icon="notifications-outline" title="Καμία ενεργή υπενθύμιση" message="Όλα είναι ενημερωμένα!" />}
          renderItem={({ item }) => (
            <ListItem icon={item.icon} iconColor={statusColor(item.status)} title={item.title} subtitle={item.subtitle} />
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1 }, container: { flex: 1, padding: 20 } });
