import React, { useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { sortByDateDesc } from '../utils/calculations';
import { ScreenHeader, EmptyState, ListItem, IconButton } from '../components/UI';
import { getCarTirePositions, getMotoTirePositions } from '../data/constants';

export default function TiresScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
  const { activeVehicle, byVehicle, tireEntries } = useVehicles();
  const isMoto = activeVehicle?.type === 'moto';
  const positions = isMoto ? getMotoTirePositions(t) : getCarTirePositions(t);
  const entries = useMemo(() => sortByDateDesc(byVehicle(tireEntries)), [tireEntries, activeVehicle]);

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          <EmptyState icon="ellipse-outline" title={t('common.addFirstVehicle')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader
          title={isMoto ? t('tires.titleMoto') : t('tires.titleCar')}
          right={<IconButton icon="add-circle" size={30} onPress={() => navigation.navigate('TireForm')} />}
        />
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={
            <EmptyState
              icon="ellipse-outline"
              title={isMoto ? t('tires.emptyTitleMoto') : t('tires.emptyTitleCar')}
            />
          }
          renderItem={({ item }) => {
            const posLabel = positions.find((p) => p.key === item.position)?.label || item.position;
            return (
              <ListItem
                icon={isMoto ? 'radio-button-on-outline' : 'ellipse-outline'}
                title={[item.brand, item.model].filter(Boolean).join(' ') || posLabel}
                subtitle={[
                  posLabel,
                  item.size,
                  item.date ? new Date(item.date).toLocaleDateString(dateLocale) : null,
                ]
                  .filter(Boolean)
                  .join(' • ')}
                onPress={() => navigation.navigate('TireForm', { entryId: item.id })}
                right={
                  <TouchableOpacity
                    onPress={() => navigation.navigate('TireForm', { renewFromId: item.id })}
                    style={[styles.renewPill, { backgroundColor: colors.primary + '22' }]}
                  >
                    <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>{t('common.renew')}</Text>
                  </TouchableOpacity>
                }
              />
            );
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 20 },
  renewPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
});
