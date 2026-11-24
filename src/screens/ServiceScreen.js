import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { sortByDateDesc, matchesQuery, inPeriod, sumField, kmRuleStatus } from '../utils/calculations';
import { ScreenHeader, EmptyState, ListItem, IconButton } from '../components/UI';
import VehicleSwitcher from '../components/VehicleSwitcher';
import SearchFilterBar from '../components/SearchFilterBar';

export default function ServiceScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
  const { activeVehicle, byVehicle, serviceEntries, serviceRules, mileageOf } = useVehicles();
  const entries = useMemo(() => sortByDateDesc(byVehicle(serviceEntries)), [serviceEntries, activeVehicle]);

  // ---- Αναζήτηση & φίλτρα ----
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState('all');
  const [kind, setKind] = useState('all'); // all | withParts | withNext

  useEffect(() => {
    setQuery('');
    setPeriod('all');
    setKind('all');
  }, [activeVehicle?.id]);

  const kindOptions = [
    { key: 'all', label: t('filters.allRecords') },
    { key: 'withParts', label: t('filters.withParts') },
    { key: 'withNext', label: t('filters.withNext') },
  ];

  const filtered = useMemo(
    () =>
      entries.filter((e) => {
        if (!inPeriod(e.date, period)) return false;
        if (kind === 'withParts' && !(e.partsUsed && e.partsUsed.length > 0)) return false;
        if (kind === 'withNext' && !(e.nextMode && e.nextMode !== 'none')) return false;
        const dateText = e.date ? new Date(e.date).toLocaleDateString(dateLocale) : '';
        const partNames = (e.partsUsed || []).map((p) => p.partName);
        return matchesQuery(e, query, ['garage', 'notes', 'mileage', 'cost'], [dateText, ...partNames]);
      }),
    [entries, query, period, kind, dateLocale]
  );

  const isFiltering = query.trim() !== '' || period !== 'all' || kind !== 'all';
  const clearFilters = () => {
    setQuery('');
    setPeriod('all');
    setKind('all');
  };

  // ---- Περίληψη κανόνων service βάσει χλμ ----
  const rulesSummary = useMemo(() => {
    if (!activeVehicle) return null;
    const rules = serviceRules.filter((r) => r.vehicleId === activeVehicle.id);
    if (rules.length === 0) return { count: 0, due: 0, overdue: 0 };
    const current = mileageOf(activeVehicle);
    let due = 0;
    let overdue = 0;
    rules.forEach((r) => {
      const s = kmRuleStatus(r, current).status;
      if (s === 'soon') due += 1;
      if (s === 'overdue') overdue += 1;
    });
    return { count: rules.length, due, overdue };
  }, [serviceRules, activeVehicle, mileageOf]);

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          <EmptyState icon="build-outline" title={t('common.addFirstVehicle')} />
        </View>
      </SafeAreaView>
    );
  }

  const rulesSubtitle =
    rulesSummary.count === 0
      ? t('serviceRules.entrySubtitleEmpty')
      : rulesSummary.overdue > 0
      ? t('serviceRules.entryOverdue', { n: rulesSummary.overdue })
      : rulesSummary.due > 0
      ? t('serviceRules.entryDue', { n: rulesSummary.due })
      : t('serviceRules.entryAllOk', { n: rulesSummary.count });
  const rulesColor =
    rulesSummary.overdue > 0 ? colors.danger : rulesSummary.due > 0 ? colors.warning : colors.primary;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader
          title={t('service.title')}
          right={
            <View style={{ flexDirection: 'row', gap: 14 }}>
              <IconButton icon="construct-outline" onPress={() => navigation.navigate('Parts')} />
              <IconButton icon="add-circle" size={30} onPress={() => navigation.navigate('ServiceForm')} />
            </View>
          }
        />
        <VehicleSwitcher onAddPress={() => navigation.navigate('VehicleForm')} />

        <TouchableOpacity
          onPress={() => navigation.navigate('ServiceRules')}
          style={[styles.rulesCard, { backgroundColor: colors.surface, borderColor: rulesColor + '55' }]}
        >
          <View style={[styles.rulesIcon, { backgroundColor: rulesColor + '22' }]}>
            <Ionicons name="speedometer-outline" size={20} color={rulesColor} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}>{t('serviceRules.title')}</Text>
            <Text style={{ color: rulesSummary.overdue > 0 || rulesSummary.due > 0 ? rulesColor : colors.textMuted, fontSize: 12, marginTop: 2 }}>
              {rulesSubtitle}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>

        {entries.length > 0 && (
          <SearchFilterBar
            query={query}
            onChangeQuery={setQuery}
            placeholder={t('filters.serviceSearch')}
            period={period}
            onChangePeriod={setPeriod}
            extra={{ options: kindOptions, value: kind, onChange: setKind }}
          />
        )}

        {isFiltering && entries.length > 0 ? (
          <View style={styles.summaryRow}>
            <Text style={{ color: colors.textMuted, fontSize: 12, flex: 1 }}>
              {t('filters.resultsSummary', { n: filtered.length, total: sumField(filtered, 'cost').toFixed(2) })}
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
              <EmptyState icon="search-outline" title={t('filters.noResults')} message={t('filters.noResultsMessage')} />
            ) : (
              <EmptyState icon="build-outline" title={t('service.emptyTitle')} message={t('service.emptyMessage')} />
            )
          }
          renderItem={({ item }) => (
            <ListItem
              icon="build-outline"
              title={item.garage || t('service.title')}
              subtitle={[
                item.date ? new Date(item.date).toLocaleDateString(dateLocale) : null,
                item.mileage ? `${Number(item.mileage).toLocaleString(dateLocale)} km` : null,
                item.cost ? `${Number(item.cost).toFixed(2)} €` : null,
                item.partsUsed?.length ? t('service.partsCount', { n: item.partsUsed.length }) : null,
              ]
                .filter(Boolean)
                .join(' • ')}
              onPress={() => navigation.navigate('ServiceForm', { entryId: item.id })}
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
  rulesCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  rulesIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, marginTop: 2 },
});
