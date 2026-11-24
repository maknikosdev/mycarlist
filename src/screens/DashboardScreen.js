import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import Card from '../components/Card';
import StatRow from '../components/StatRow';
import VehicleSwitcher from '../components/VehicleSwitcher';
import { EmptyState, PrimaryButton, IconButton } from '../components/UI';
import {
  latestMileage,
  kmSinceLast,
  sortByDateDesc,
  expiryStatus,
  daysUntil,
  kmRuleStatus,
} from '../utils/calculations';

export default function DashboardScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
  const {
    activeVehicle,
    byVehicle,
    fuelEntries,
    serviceEntries,
    tireEntries,
    kteoEntries,
    emissionsEntries,
    insuranceEntries,
    serviceRules,
    vehicles,
  } = useVehicles();

  const vFuel = useMemo(() => sortByDateDesc(byVehicle(fuelEntries)), [fuelEntries, activeVehicle]);
  const vService = useMemo(() => sortByDateDesc(byVehicle(serviceEntries)), [serviceEntries, activeVehicle]);
  const vTires = useMemo(() => sortByDateDesc(byVehicle(tireEntries)), [tireEntries, activeVehicle]);
  const vKteo = useMemo(() => sortByDateDesc(byVehicle(kteoEntries), 'expiry'), [kteoEntries, activeVehicle]);
  const vEmissions = useMemo(() => sortByDateDesc(byVehicle(emissionsEntries), 'expiry'), [emissionsEntries, activeVehicle]);
  const vInsurance = useMemo(() => sortByDateDesc(byVehicle(insuranceEntries), 'end'), [insuranceEntries, activeVehicle]);

  const currentMileage = latestMileage(activeVehicle, vFuel, vService);
  const lastFuel = vFuel[0];
  const lastService = vService[0];
  const lastTire = vTires[0];
  const nextKteo = vKteo.find((e) => daysUntil(e.expiry) !== null && daysUntil(e.expiry) >= -9999);
  const nextEmissions = vEmissions[0];
  const nextInsurance = vInsurance[0];

  // Service βάσει χλμ: οι 3 πιο επείγοντες κανόνες του ενεργού οχήματος
  const kmRules = useMemo(() => {
    if (!activeVehicle) return [];
    const order = { overdue: 0, soon: 1, ok: 2 };
    return serviceRules
      .filter((r) => r.vehicleId === activeVehicle.id)
      .map((rule) => ({ rule, info: kmRuleStatus(rule, currentMileage) }))
      .filter((x) => x.info.status !== 'unknown')
      .sort((a, b) => order[a.info.status] - order[b.info.status] || a.info.remainingKm - b.info.remainingKm)
      .slice(0, 3);
  }, [serviceRules, activeVehicle, currentMileage]);

  const kmSinceService = kmSinceLast(currentMileage, lastService?.mileage);
  const kmSinceTire = kmSinceLast(currentMileage, lastTire?.mileage);

  // Όταν ο χρήστης πατάει "Προσθήκη οχήματος", ρωτάμε πρώτα αν είναι
  // αυτοκίνητο ή μηχανή, και ανοίγουμε τη φόρμα ήδη προεπιλεγμένη σε αυτόν
  // τον τύπο (ο χρήστης μπορεί πάντα να τον αλλάξει μέσα στη φόρμα).
  const promptAddVehicle = () => {
    Alert.alert(t('vehicle.chooseTypeTitle'), t('vehicle.chooseTypeMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('vehicleTypes.moto'), onPress: () => navigation.navigate('VehicleForm', { initialType: 'moto' }) },
      { text: t('vehicleTypes.car'), onPress: () => navigation.navigate('VehicleForm', { initialType: 'car' }) },
    ]);
  };

  const monthCost = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const inMonth = (d) => d && new Date(d).getFullYear() === y && new Date(d).getMonth() === m;
    let total = 0;
    vFuel.forEach((e) => { if (inMonth(e.date)) total += Number(e.totalCost || 0); });
    vService.forEach((e) => { if (inMonth(e.date)) total += Number(e.cost || 0); });
    return total;
  }, [vFuel, vService]);

  const reminders = useMemo(() => {
    const list = [];
    if (nextKteo) list.push({ label: t('kteo.title'), date: nextKteo.expiry, icon: 'checkmark-done-circle-outline' });
    if (nextEmissions) list.push({ label: t('emissions.title'), date: nextEmissions.expiry, icon: 'cloud-outline' });
    if (nextInsurance) list.push({ label: t('insurance.title'), date: nextInsurance.end, icon: 'shield-checkmark-outline' });
    return list
      .filter((r) => r.date)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 1);
  }, [nextKteo, nextEmissions, nextInsurance, t]);

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          <EmptyState
            icon="car-sport-outline"
            title={t('dashboard.noVehicleTitle')}
            message={t('dashboard.noVehicleMessage')}
          />
          <PrimaryButton
            title={t('dashboard.addVehicle')}
            icon="add-circle-outline"
            onPress={promptAddVehicle}
          />
        </View>
      </SafeAreaView>
    );
  }

  const isMoto = activeVehicle.type === 'moto';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topRow}>
          <Text style={[styles.title, { color: colors.text }]}>MyCarList</Text>
          <IconButton icon="notifications-outline" onPress={() => navigation.navigate('Notifications')} />
        </View>

        <VehicleSwitcher onAddPress={promptAddVehicle} />

        <Card>
          <TouchableOpacity
            style={styles.vehicleHeader}
            onPress={() => navigation.navigate('VehicleForm', { vehicleId: activeVehicle.id })}
          >
            <View style={[styles.vehicleIcon, { backgroundColor: colors.primary + '22' }]}>
              <Ionicons name={isMoto ? 'bicycle' : 'car-sport'} size={26} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.vehicleTitle, { color: colors.text }]}>
                {activeVehicle.brand || (isMoto ? t('vehicleTypes.moto') : t('vehicleTypes.car'))} {activeVehicle.model || ''}
              </Text>
              <Text style={[styles.vehicleSub, { color: colors.textMuted }]}>
                {[activeVehicle.year, activeVehicle.plate].filter(Boolean).join(' • ') || t('dashboard.tapToEdit')}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <StatRow
            icon="speedometer-outline"
            label={t('dashboard.currentMileage')}
            value={currentMileage !== null ? `${currentMileage.toLocaleString(dateLocale)} km` : null}
          />
          <StatRow
            icon="build-outline"
            label={t('dashboard.sinceLastService')}
            value={kmSinceService !== null ? `${kmSinceService.toLocaleString(dateLocale)} km` : null}
          />
          <StatRow
            icon={isMoto ? 'radio-button-on-outline' : 'ellipse-outline'}
            label={isMoto ? t('dashboard.sinceLastTireMoto') : t('dashboard.sinceLastTireCar')}
            value={kmSinceTire !== null ? `${kmSinceTire.toLocaleString(dateLocale)} km` : null}
          />
          <StatRow
            icon="water-outline"
            label={t('dashboard.lastFuelUp')}
            value={lastFuel ? new Date(lastFuel.date).toLocaleDateString(dateLocale) : null}
            sub={lastFuel?.totalCost ? `${Number(lastFuel.totalCost).toFixed(2)} €` : null}
          />
        </Card>

        <Card>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('dashboard.deadlines')}</Text>
          <StatRow
            icon="checkmark-done-circle-outline"
            label={t('dashboard.nextKteo')}
            value={nextKteo?.expiry ? new Date(nextKteo.expiry).toLocaleDateString(dateLocale) : null}
            status={nextKteo?.expiry ? expiryStatus(nextKteo.expiry) : undefined}
            onPress={() => navigation.navigate('Kteo')}
          />
          {!isMoto && (
            <StatRow
              icon="cloud-outline"
              label={t('dashboard.emissionsCard')}
              value={nextEmissions?.expiry ? new Date(nextEmissions.expiry).toLocaleDateString(dateLocale) : null}
              status={nextEmissions?.expiry ? expiryStatus(nextEmissions.expiry) : undefined}
              onPress={() => navigation.navigate('Emissions')}
            />
          )}
          <StatRow
            icon="shield-checkmark-outline"
            label={t('dashboard.insurance')}
            value={nextInsurance?.end ? new Date(nextInsurance.end).toLocaleDateString(dateLocale) : null}
            status={nextInsurance?.end ? expiryStatus(nextInsurance.end) : undefined}
            onPress={() => navigation.navigate('Insurance')}
          />
          <StatRow
            icon="cash-outline"
            label={t('dashboard.monthExpenses')}
            value={`${monthCost.toFixed(2)} €`}
          />
          {reminders[0] ? (
            <StatRow
              icon="notifications-outline"
              iconColor={colors.warning}
              label={t('dashboard.nextReminder')}
              value={`${reminders[0].label} — ${new Date(reminders[0].date).toLocaleDateString(dateLocale)}`}
              status={expiryStatus(reminders[0].date)}
            />
          ) : null}
        </Card>

        {kmRules.length > 0 ? (
          <Card>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('serviceRules.dashboardTitle')}</Text>
            {kmRules.map(({ rule, info }) => (
              <StatRow
                key={rule.id}
                icon="repeat-outline"
                label={rule.name}
                value={
                  info.status === 'overdue'
                    ? t('serviceRules.overdueBy', { km: Math.abs(Math.round(info.remainingKm)).toLocaleString(dateLocale) })
                    : t('serviceRules.remaining', { km: Math.round(info.remainingKm).toLocaleString(dateLocale) })
                }
                status={info.status === 'overdue' ? 'expired' : info.status}
                onPress={() => navigation.navigate('ServiceTab', { screen: 'ServiceRules' })}
              />
            ))}
          </Card>
        ) : null}

        {vehicles.length >= 2 ? (
          <Card>
            <StatRow
              icon="git-compare-outline"
              label={t('compare.title')}
              value={t('compare.openHint')}
              onPress={() => navigation.navigate('Compare')}
            />
          </Card>
        ) : null}

        <View style={styles.quickGrid}>
          <QuickAction
            icon="water-outline"
            label={t('dashboard.quickRefuel')}
            onPress={() => navigation.navigate('FuelTab', { screen: 'FuelList' })}
          />
          <QuickAction
            icon="build-outline"
            label={t('dashboard.quickService')}
            onPress={() => navigation.navigate('ServiceTab', { screen: 'ServiceList' })}
          />
          <QuickAction
            icon={isMoto ? 'radio-button-on-outline' : 'ellipse-outline'}
            label={isMoto ? t('dashboard.quickTiresMoto') : t('dashboard.quickTiresCar')}
            onPress={() => navigation.navigate('Tires')}
          />
          <QuickAction icon="document-text-outline" label={t('dashboard.quickDocuments')} onPress={() => navigation.navigate('Documents')} />
          <QuickAction icon="shield-checkmark-outline" label={t('dashboard.quickInsurance')} onPress={() => navigation.navigate('Insurance')} />
          <QuickAction icon="alarm-outline" label={t('dashboard.quickReminders')} onPress={() => navigation.navigate('Reminders')} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function QuickAction({ icon, label, onPress }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity style={[styles.quickItem, { backgroundColor: colors.surface }]} onPress={onPress}>
      <View style={[styles.quickIcon, { backgroundColor: colors.primary + '22' }]}>
        <Ionicons name={icon} size={22} color={colors.primary} />
      </View>
      <Text style={[styles.quickLabel, { color: colors.text }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  title: { fontSize: 28, fontWeight: '800' },
  vehicleHeader: { flexDirection: 'row', alignItems: 'center' },
  vehicleIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  vehicleTitle: { fontSize: 18, fontWeight: '800' },
  vehicleSub: { fontSize: 13, marginTop: 3 },
  divider: { height: 1, backgroundColor: '#00000010', marginVertical: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '800', marginBottom: 6 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 6 },
  quickItem: {
    width: '47%',
    borderRadius: 18,
    padding: 16,
    alignItems: 'flex-start',
  },
  quickIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  quickLabel: { fontSize: 14, fontWeight: '700' },
});
