import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import Card from '../components/Card';
import { ChipSelector } from '../components/FormField';
import { ScreenHeader, EmptyState, IconButton } from '../components/UI';
import { vehicleCompareStats } from '../utils/compare';

const nameOf = (v, fallback) => [v.brand, v.model].filter(Boolean).join(' ') || v.plate || fallback;

export default function CompareScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const locale = language === 'en' ? 'en-GB' : 'el-GR';
  const { vehicles, fuelEntries, serviceEntries, tireEntries, insuranceEntries, kteoEntries } = useVehicles();

  const [idA, setIdA] = useState(vehicles[0]?.id || null);
  const [idB, setIdB] = useState(vehicles[1]?.id || null);
  const [period, setPeriod] = useState('all');

  const vehicleA = vehicles.find((v) => v.id === idA) || vehicles[0];
  const vehicleB = vehicles.find((v) => v.id === idB) || vehicles[1];

  const data = useMemo(
    () => ({ fuel: fuelEntries, service: serviceEntries, tires: tireEntries, insurance: insuranceEntries, kteo: kteoEntries }),
    [fuelEntries, serviceEntries, tireEntries, insuranceEntries, kteoEntries]
  );
  const a = useMemo(() => (vehicleA ? vehicleCompareStats(vehicleA, data, period) : null), [vehicleA, data, period]);
  const b = useMemo(() => (vehicleB ? vehicleCompareStats(vehicleB, data, period) : null), [vehicleB, data, period]);

  if (vehicles.length < 2) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.container}>
          <ScreenHeader title={t('compare.title')} right={<IconButton icon="close" onPress={() => navigation.goBack()} />} />
          <EmptyState icon="git-compare-outline" title={t('compare.needTwoTitle')} message={t('compare.needTwoMessage')} />
        </View>
      </SafeAreaView>
    );
  }

  const vehicleOptions = vehicles.map((v) => ({ key: v.id, label: nameOf(v, t('vehicleTypes.car')) }));
  const periodOptions = [
    { key: 'all', label: t('filters.periodAll') },
    { key: 'year', label: t('filters.periodYear') },
    { key: '3m', label: t('filters.period3m') },
  ];

  const num = (v, d = 0) => (v === null || v === undefined ? null : Number(v).toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d }));
  // lowerBetter: true → μικρότερη τιμή κερδίζει, false → μεγαλύτερη, null → χωρίς σύγκριση
  const rows = [
    { key: 'totalCost', label: t('compare.totalCost'), fmt: (v) => `${num(v, 2)} €`, lowerBetter: true },
    { key: 'fuelCost', label: t('compare.fuelCost'), fmt: (v) => `${num(v, 2)} €`, lowerBetter: true },
    { key: 'serviceCost', label: t('compare.serviceCost'), fmt: (v) => `${num(v, 2)} €`, lowerBetter: true },
    { key: 'costPerKm', label: t('compare.costPerKm'), fmt: (v) => `${num(v, 3)} €/km`, lowerBetter: true },
    { key: 'consumption', label: t('compare.consumption'), fmt: (v) => `${num(v, 1)} L/100km`, lowerBetter: true },
    { key: 'fuelPrice', label: t('compare.fuelPrice'), fmt: (v) => `${num(v, 3)} €`, lowerBetter: true },
    { key: 'mileage', label: t('compare.mileage'), fmt: (v) => `${num(v)} km`, lowerBetter: null },
    { key: 'fuelUps', label: t('compare.fuelUps'), fmt: (v) => String(v), lowerBetter: null },
    { key: 'services', label: t('compare.services'), fmt: (v) => String(v), lowerBetter: null },
  ];

  const Cell = ({ value, fmt, win }) => (
    <View style={styles.cell}>
      <Text style={{ color: win ? colors.success : colors.text, fontWeight: win ? '800' : '600', fontSize: 14 }} numberOfLines={1}>
        {value === null || value === undefined ? '—' : fmt(value)}
      </Text>
      {win ? <Ionicons name="trophy-outline" size={13} color={colors.success} style={{ marginLeft: 4 }} /> : null}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <ScreenHeader
          title={t('compare.title')}
          subtitle={t('compare.subtitle')}
          right={<IconButton icon="close" onPress={() => navigation.goBack()} />}
        />

        <ChipSelector label={t('compare.vehicleA')} options={vehicleOptions} value={vehicleA.id} onChange={setIdA} />
        <ChipSelector label={t('compare.vehicleB')} options={vehicleOptions} value={vehicleB.id} onChange={setIdB} />
        <ChipSelector label={t('compare.period')} options={periodOptions} value={period} onChange={setPeriod} />

        <Card>
          <View style={styles.row}>
            <View style={styles.labelCol} />
            <View style={styles.cell}>
              <Text style={[styles.head, { color: colors.primary }]} numberOfLines={1}>{nameOf(vehicleA, 'A')}</Text>
            </View>
            <View style={styles.cell}>
              <Text style={[styles.head, { color: colors.primary }]} numberOfLines={1}>{nameOf(vehicleB, 'B')}</Text>
            </View>
          </View>
          {vehicleA.id === vehicleB.id ? (
            <Text style={{ color: colors.warning, fontSize: 12, marginVertical: 8 }}>{t('compare.sameVehicle')}</Text>
          ) : null}
          {rows.map((r) => {
            const va = a?.[r.key];
            const vb = b?.[r.key];
            let winA = false;
            let winB = false;
            if (r.lowerBetter !== null && va !== null && vb !== null && va !== undefined && vb !== undefined && va !== vb) {
              winA = r.lowerBetter ? va < vb : va > vb;
              winB = !winA;
            }
            return (
              <View key={r.key} style={[styles.row, { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
                <View style={styles.labelCol}>
                  <Text style={{ color: colors.textMuted, fontSize: 12 }}>{r.label}</Text>
                </View>
                <Cell value={va} fmt={r.fmt} win={winA} />
                <Cell value={vb} fmt={r.fmt} win={winB} />
              </View>
            );
          })}
        </Card>

        <Text style={{ color: colors.textMuted, fontSize: 12, lineHeight: 17 }}>{t('compare.note')}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11 },
  labelCol: { flex: 1.1, paddingRight: 6 },
  cell: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  head: { fontSize: 13, fontWeight: '800' },
});
