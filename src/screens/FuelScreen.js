import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import {
  sortByDateDesc,
  averageConsumption,
  costPerKm,
  matchesQuery,
  inPeriod,
  sumField,
} from '../utils/calculations';
import { ScreenHeader, EmptyState, ListItem, IconButton } from '../components/UI';
import Card from '../components/Card';
import StatRow from '../components/StatRow';
import VehicleSwitcher from '../components/VehicleSwitcher';
import SearchFilterBar from '../components/SearchFilterBar';

export default function FuelScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
  const { activeVehicle, byVehicle, fuelEntries } = useVehicles();
  const entries = useMemo(() => sortByDateDesc(byVehicle(fuelEntries)), [fuelEntries, activeVehicle]);
  const isElectric = activeVehicle?.fuelType === 'electric';

  // ---- Αναζήτηση & φίλτρα ----
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Καθαρισμός φίλτρων όταν αλλάζει το ενεργό όχημα
  useEffect(() => {
    setQuery('');
    setPeriod('all');
    setTypeFilter('all');
  }, [activeVehicle?.id]);

  const typeOptions = useMemo(() => {
    const types = [...new Set(entries.map((e) => e.fuelType).filter(Boolean))];
    return [
      { key: 'all', label: t('filters.allTypes') },
      ...types.map((k) => ({ key: k, label: t(`fuelTypes.${k}`) })),
    ];
  }, [entries, t]);

  const filtered = useMemo(
    () =>
      entries.filter((e) => {
        if (!inPeriod(e.date, period)) return false;
        if (typeFilter !== 'all' && e.fuelType !== typeFilter) return false;
        const dateText = e.date ? new Date(e.date).toLocaleDateString(dateLocale) : '';
        return matchesQuery(
          e,
          query,
          ['station', 'notes', 'fuelType', 'fuelQuality', 'quality', 'mileage', 'totalCost'],
          [dateText, e.fuelType ? t(`fuelTypes.${e.fuelType}`) : '']
        );
      }),
    [entries, query, period, typeFilter, dateLocale, t]
  );

  const isFiltering = query.trim() !== '' || period !== 'all' || typeFilter !== 'all';
  const clearFilters = () => {
    setQuery('');
    setPeriod('all');
    setTypeFilter('all');
  };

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

        {entries.length > 0 && (
          <SearchFilterBar
            query={query}
            onChangeQuery={setQuery}
            placeholder={t('filters.fuelSearch')}
            period={period}
            onChangePeriod={setPeriod}
            extra={{ options: typeOptions, value: typeFilter, onChange: setTypeFilter }}
          />
        )}

        {isFiltering && entries.length > 0 ? (
          <View style={styles.summaryRow}>
            <Text style={{ color: colors.textMuted, fontSize: 12, flex: 1 }}>
              {t('filters.resultsSummary', {
                n: filtered.length,
                total: sumField(filtered, 'totalCost').toFixed(2),
              })}
            </Text>
            <TouchableOpacity onPress={clearFilters}>
              <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>{t('filters.clear')}</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={
            entries.length > 0 ? (
              <EmptyState
                icon="search-outline"
                title={t('filters.noResults')}
                message={t('filters.noResultsMessage')}
              />
            ) : (
              <EmptyState
                icon="water-outline"
                title={t('fuel.emptyTitle')}
                message={t('fuel.emptyMessage')}
              />
            )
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
  summaryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, marginTop: 2 },
});
