import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { useTheme } from '../theme/ThemeContext';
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
        <View style={styles.container}><EmptyState icon="stats-chart-outline" title="Πρόσθεσε πρώτα ένα όχημα" /></View>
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

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <ScreenHeader title="Στατιστικά" />
        <VehicleSwitcher onAddPress={() => navigation.navigate('DashboardTab', { screen: 'VehicleForm' })} />

        <Card>
          {!isElectric && (
            <StatRow
              icon="speedometer-outline"
              label="Μέση κατανάλωση"
              value={averageConsumption(vFuel) !== null ? `${averageConsumption(vFuel).toFixed(1)} L/100km` : null}
            />
          )}
          <StatRow
            icon={isElectric ? 'flash-outline' : 'water-outline'}
            label={isElectric ? 'Σύνολο kWh' : 'Σύνολο λίτρων'}
            value={
              isElectric
                ? `${sumField(vFuel, 'kwh').toFixed(1)} kWh`
                : `${sumField(vFuel, 'liters').toFixed(1)} L`
            }
          />
          <StatRow icon="cash-outline" label="Συνολικό κόστος καυσίμων" value={`${fuelCost.toFixed(2)} €`} />
          <StatRow icon="build-outline" label="Έξοδα service" value={`${serviceCost.toFixed(2)} €`} />
          <StatRow icon="ellipse-outline" label="Έξοδα ελαστικών" value={`${tiresCost.toFixed(2)} €`} />
          <StatRow icon="shield-checkmark-outline" label="Έξοδα ασφάλειας" value={`${insuranceCost.toFixed(2)} €`} />
          <StatRow icon="checkmark-done-circle-outline" label="Έξοδα ΚΤΕΟ" value={`${kteoCost.toFixed(2)} €`} />
          <StatRow icon="wallet-outline" label="Συνολικό κόστος κατοχής" value={`${totalCost.toFixed(2)} €`} />
          <StatRow
            icon="trending-down-outline"
            label="Κόστος ανά km"
            value={
              currentMileage && totalCost
                ? `${(totalCost / currentMileage).toFixed(3)} €/km`
                : costPerKm(vFuel) !== null
                ? `${costPerKm(vFuel).toFixed(3)} €/km (καύσιμο)`
                : null
            }
          />
          {!isElectric && (
            <StatRow
              icon="pricetag-outline"
              label="Μέση τιμή καυσίμου"
              value={averageFuelPrice(vFuel) !== null ? `${averageFuelPrice(vFuel).toFixed(3)} €` : null}
            />
          )}
        </Card>

        <Card>
          <View style={styles.chartHeader}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Έξοδα ανά περίοδο</Text>
            <View style={styles.periodToggle}>
              {[{ key: 'month', label: 'Μήνας' }, { key: 'year', label: 'Έτος' }].map((p) => (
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
              Δεν υπάρχουν αρκετά δεδομένα ακόμα.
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
