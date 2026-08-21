import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { sortByDateDesc, averageConsumption, costPerKm } from '../utils/calculations';
import { ScreenHeader, EmptyState, ListItem, IconButton } from '../components/UI';
import Card from '../components/Card';
import StatRow from '../components/StatRow';
import VehicleSwitcher from '../components/VehicleSwitcher';

export default function FuelScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
  const { activeVehicle, byVehicle, fuelEntries } = useVehicles();
  const entries = useMemo(() => sortByDateDesc(byVehicle(fuelEntries)), [fuelEntries, activeVehicle]);
  const isElectric = activeVehicle?.fuelType === 'electric';

  const avgConsumption = averageConsumption(entries);
  const avgCostKm = costPerKm(entries);

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          <EmptyState icon="water-outline" title={t('common.addFirstVehicle')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader
          title={t('fuel.title')}
          right={<IconButton icon="add-circle" size={30} onPress={() => navigation.navigate('FuelForm')} />}
        />
        <VehicleSwitcher onAddPress={() => navigation.navigate('VehicleForm')} />

        {entries.length > 0 && (
          <Card>
            <StatRow
              icon="speedometer-outline"
              label={t('fuel.avgConsumption')}
              value={
                isElectric
                  ? null
                  : avgConsumption !== null
                  ? `${avgConsumption.toFixed(1)} L/100km`
                  : null
              }
            />
            <StatRow
              icon="cash-outline"
              label={t('fuel.costPerKm')}
              value={avgCostKm !== null ? `${avgCostKm.toFixed(3)} €/km` : null}
            />
          </Card>
        )}

        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={
            <EmptyState
              icon="water-outline"
              title={t('fuel.emptyTitle')}
              message={t('fuel.emptyMessage')}
            />
          }
          renderItem={({ item }) => (
            <ListItem
              icon={item.fuelType === 'electric' ? 'flash-outline' : 'water-outline'}
              title={`${item.totalCost ? Number(item.totalCost).toFixed(2) + ' €' : t('fuel.station_')}`}
              subtitle={[
                item.date ? new Date(item.date).toLocaleDateString(dateLocale) : null,
                item.station,
                item.mileage ? `${Number(item.mileage).toLocaleString(dateLocale)} km` : null,
              ]
                .filter(Boolean)
                .join(' • ')}
              onPress={() => navigation.navigate('FuelForm', { entryId: item.id })}
            />
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 20 },
});
