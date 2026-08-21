import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart } from 'react-native-chart-kit';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import Card from '../components/Card';
import StatRow from '../components/StatRow';
import VehicleSwitcher from '../components/VehicleSwitcher';
import { ScreenHeader, EmptyState } from '../components/UI';
import {
  averageConsumption,
  costPerKm,
  averageFuelPrice,
  sumField,
  groupSumByMonth,
  groupSumByYear,
  latestMileage,
} from '../utils/calculations';

const screenWidth = Dimensions.get('window').width;

export default function StatisticsScreen({ navigation }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const {
    activeVehicle,
    byVehicle,
    fuelEntries,
    serviceEntries,
    tireEntries,
    insuranceEntries,
    kteoEntries,
  } = useVehicles();
  const [period, setPeriod] = useState('month'); // month | year

  const vFuel = byVehicle(fuelEntries);
  const vService = byVehicle(serviceEntries);
  const vTires = byVehicle(tireEntries);
  const vInsurance = byVehicle(insuranceEntries);
  const vKteo = byVehicle(kteoEntries);

  const isElectric = activeVehicle?.fuelType === 'electric';
  const currentMileage = latestMileage(activeVehicle, vFuel, vService);

  const fuelCost = sumField(vFuel, 'totalCost');
  const serviceCost = sumField(vService, 'cost');
  const tiresCost = sumField(vTires, 'cost');
  const insuranceCost = sumField(vInsurance, 'cost');
  const kteoCost = sumField(vKteo, 'cost');
  const totalCost = fuelCost + serviceCost + tiresCost + insuranceCost + kteoCost;

  const chartData = useMemo(() => {
    const allExpenseEntries = [
      ...vFuel.map((e) => ({ date: e.date, cost: e.totalCost })),
      ...vService.map((e) => ({ date: e.date, cost: e.cost })),
      ...vTires.map((e) => ({ date: e.date, cost: e.cost })),
      ...vInsurance.map((e) => ({ date: e.end, cost: e.cost })),
      ...vKteo.map((e) => ({ date: e.date, cost: e.cost })),
    ].filter((e) => e.date && e.cost);

    const grouped =
      period === 'month' ? groupSumByMonth(allExpenseEntries, 'cost') : groupSumByYear(allExpenseEntries, 'cost');
    const keys = Object.keys(grouped).sort().slice(-6);
    return {
      labels: keys.map((k) => (period === 'month' ? k.slice(2) : k)),
      values: keys.map((k) => Math.round(grouped[k])),
    };
  }, [vFuel, vService, vTires, vInsurance, vKteo, period]);

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}><EmptyState icon="stats-chart-outline" title={t('common.addFirstVehicle')} /></View>
      </SafeAreaView>
    );
  }

  const chartConfig = {
    backgroundGradientFrom: colors.card,
    backgroundGradientTo: colors.card,
    decimalPlaces: 0,
    color: (opacity = 1) => colors.primary + Math.round(opacity * 255).toString(16).padStart(2, '0'),
    labelColor: () => colors.textMuted,
    barPercentage: 0.55,
    propsForBackgroundLines: { stroke: colors.border },
  };

  const PERIOD_OPTIONS = [
    { key: 'month', label: t('statistics.month') },
    { key: 'year', label: t('statistics.year') },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <ScreenHeader title={t('statistics.title')} />
        <VehicleSwitcher onAddPress={() => navigation.navigate('DashboardTab', { screen: 'VehicleForm' })} />

        <Card>
          {!isElectric && (
            <StatRow
              icon="speedometer-outline"
              label={t('statistics.avgConsumption')}
              value={averageConsumption(vFuel) !== null ? `${averageConsumption(vFuel).toFixed(1)} L/100km` : null}
            />
          )}
          <StatRow
            icon={isElectric ? 'flash-outline' : 'water-outline'}
            label={isElectric ? t('statistics.totalKwh') : t('statistics.totalLiters')}
            value={
              isElectric
                ? `${sumField(vFuel, 'kwh').toFixed(1)} kWh`
                : `${sumField(vFuel, 'liters').toFixed(1)} L`
            }
          />
          <StatRow icon="cash-outline" label={t('statistics.totalFuelCost')} value={`${fuelCost.toFixed(2)} €`} />
          <StatRow icon="build-outline" label={t('statistics.serviceCost')} value={`${serviceCost.toFixed(2)} €`} />
          <StatRow icon="ellipse-outline" label={t('statistics.tiresCost')} value={`${tiresCost.toFixed(2)} €`} />
          <StatRow icon="shield-checkmark-outline" label={t('statistics.insuranceCost')} value={`${insuranceCost.toFixed(2)} €`} />
          <StatRow icon="checkmark-done-circle-outline" label={t('statistics.kteoCost')} value={`${kteoCost.toFixed(2)} €`} />
          <StatRow icon="wallet-outline" label={t('statistics.totalOwnership')} value={`${totalCost.toFixed(2)} €`} />
          <StatRow
            icon="trending-down-outline"
            label={t('statistics.costPerKm')}
            value={
              currentMileage && totalCost
                ? `${(totalCost / currentMileage).toFixed(3)} €/km`
                : costPerKm(vFuel) !== null
                ? t('statistics.costPerKmFuelOnly', { v: costPerKm(vFuel).toFixed(3) })
                : null
            }
          />
          {!isElectric && (
            <StatRow
              icon="pricetag-outline"
              label={t('statistics.avgFuelPrice')}
              value={averageFuelPrice(vFuel) !== null ? `${averageFuelPrice(vFuel).toFixed(3)} €` : null}
            />
          )}
        </Card>

        <Card>
          <View style={styles.chartHeader}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>{t('statistics.expensesByPeriod')}</Text>
            <View style={styles.periodToggle}>
              {PERIOD_OPTIONS.map((p) => (
                <TouchableOpacity
                  key={p.key}
                  onPress={() => setPeriod(p.key)}
                  style={[
                    styles.periodBtn,
                    { backgroundColor: period === p.key ? colors.primary : colors.surfaceVariant },
                  ]}
                >
                  <Text style={{ color: period === p.key ? colors.onPrimary : colors.text, fontSize: 12, fontWeight: '700' }}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          {chartData.values.length > 0 ? (
            <BarChart
              data={{ labels: chartData.labels, datasets: [{ data: chartData.values }] }}
              width={screenWidth - 76}
              height={200}
              yAxisLabel=""
              yAxisSuffix="€"
              chartConfig={chartConfig}
              fromZero
              style={{ borderRadius: 16, marginTop: 8 }}
              withInnerLines={false}
            />
          ) : (
            <Text style={{ color: colors.textMuted, paddingVertical: 20, textAlign: 'center' }}>
              {t('statistics.notEnoughData')}
            </Text>
          )}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chartTitle: { fontSize: 15, fontWeight: '800' },
  periodToggle: { flexDirection: 'row', gap: 6 },
  periodBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 100 },
});
