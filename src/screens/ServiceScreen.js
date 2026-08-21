import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { sortByDateDesc } from '../utils/calculations';
import { ScreenHeader, EmptyState, ListItem, IconButton } from '../components/UI';
import VehicleSwitcher from '../components/VehicleSwitcher';

export default function ServiceScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
  const { activeVehicle, byVehicle, serviceEntries } = useVehicles();
  const entries = useMemo(() => sortByDateDesc(byVehicle(serviceEntries)), [serviceEntries, activeVehicle]);

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          <EmptyState icon="build-outline" title={t('common.addFirstVehicle')} />
        </View>
      </SafeAreaView>
    );
  }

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

        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={
            <EmptyState icon="build-outline" title={t('service.emptyTitle')} message={t('service.emptyMessage')} />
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

const styles = StyleSheet.create({ safe: { flex: 1 }, container: { flex: 1, padding: 20 } });
