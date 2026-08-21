import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { ScreenHeader, EmptyState, ListItem, IconButton } from '../components/UI';
import { expiryStatus, daysUntil, latestMileage, kmSinceLast } from '../utils/calculations';

export default function NotificationsScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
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
      const label = `${v.brand || (v.type === 'moto' ? t('vehicleTypes.moto') : t('vehicleTypes.car'))} ${v.model || ''}`.trim();
      const vFuel = fuelEntries.filter((e) => e.vehicleId === v.id);
      const vService = serviceEntries.filter((e) => e.vehicleId === v.id);
      const currentMileage = latestMileage(v, vFuel, vService);

      kteoEntries.filter((e) => e.vehicleId === v.id && e.expiry).forEach((e) => {
        list.push({ id: 'kteo-' + e.id, icon: 'checkmark-done-circle-outline', title: t('notifications.kteoTitle', { v: label }), date: e.expiry });
      });
      emissionsEntries.filter((e) => e.vehicleId === v.id && e.expiry).forEach((e) => {
        list.push({ id: 'em-' + e.id, icon: 'cloud-outline', title: t('notifications.emissionsTitle', { v: label }), date: e.expiry });
      });
      insuranceEntries.filter((e) => e.vehicleId === v.id && e.end).forEach((e) => {
        list.push({ id: 'ins-' + e.id, icon: 'shield-checkmark-outline', title: t('notifications.insuranceTitle', { v: label }), date: e.end });
      });
      tireEntries.filter((e) => e.vehicleId === v.id && e.expectedKm && e.mileage).forEach((e) => {
        const kmDriven = kmSinceLast(currentMileage, e.mileage);
        if (kmDriven !== null) {
          const remaining = Number(e.expectedKm) - kmDriven;
          if (remaining <= 2000) {
            list.push({
              id: 'tire-' + e.id,
              icon: 'ellipse-outline',
              title: v.type === 'moto' ? t('notifications.tireTitleMoto', { v: label }) : t('notifications.tireTitleCar', { v: label }),
              subtitleOverride: remaining <= 0 ? t('notifications.tireNeedsChange') : t('notifications.tireRemaining', { km: remaining.toLocaleString(dateLocale) }),
              status: remaining <= 0 ? 'urgent' : 'soon',
            });
          }
        }
      });
      serviceEntries
        .filter((e) => e.vehicleId === v.id && e.nextMode === 'date' && e.nextDate)
        .forEach((e) => {
          list.push({ id: 'svc-' + e.id, icon: 'build-outline', title: t('notifications.nextServiceTitle', { v: label }), date: e.nextDate });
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
            ? `${new Date(item.date).toLocaleDateString(dateLocale)} ${
                daysUntil(item.date) >= 0 ? t('notifications.daysUntilSuffix', { n: daysUntil(item.date) }) : t('notifications.expiredSuffix')
              }`
            : ''),
      }))
      .sort((a, b) => {
        const order = { expired: 0, urgent: 1, soon: 2, ok: 3, none: 4 };
        return order[a.status] - order[b.status];
      });
  }, [vehicles, fuelEntries, serviceEntries, tireEntries, kteoEntries, emissionsEntries, insuranceEntries, reminders, t]);

  const statusColor = (s) =>
    ({ expired: colors.danger, urgent: colors.danger, soon: colors.warning, ok: colors.success, none: colors.primary }[s]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader title={t('notifications.title')} right={<IconButton icon="close" onPress={() => navigation.goBack()} />} />
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={<EmptyState icon="notifications-outline" title={t('notifications.emptyTitle')} message={t('notifications.emptyMessage')} />}
          renderItem={({ item }) => (
            <ListItem icon={item.icon} iconColor={statusColor(item.status)} title={item.title} subtitle={item.subtitle} />
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1 }, container: { flex: 1, padding: 20 } });
