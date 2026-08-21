import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { sortByDateDesc, expiryStatus } from '../utils/calculations';
import { ScreenHeader, EmptyState, ListItem, IconButton } from '../components/UI';
import { getDocTypes } from '../data/constants';

export default function DocumentsScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
  const { activeVehicle, byVehicle, documentEntries } = useVehicles();
  const list = useMemo(() => sortByDateDesc(byVehicle(documentEntries), 'issueDate'), [documentEntries, activeVehicle]);
  const docTypes = getDocTypes(t);

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          <EmptyState icon="document-text-outline" title={t('common.addFirstVehicle')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader
          title={t('documents.title')}
          subtitle={t('documents.subtitle')}
          right={<IconButton icon="add-circle" size={30} onPress={() => navigation.navigate('DocumentForm')} />}
        />
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={
            <EmptyState
              icon="document-text-outline"
              title={t('documents.emptyTitle')}
              message={t('documents.emptyMessage')}
            />
          }
          renderItem={({ item }) => {
            const typeLabel = docTypes.find((dt) => dt.key === item.type)?.label || t('documents.genericTitle');
            return (
              <ListItem
                icon="document-text-outline"
                iconColor={
                  item.expiryDate
                    ? { ok: colors.success, soon: colors.warning, urgent: colors.danger, expired: colors.danger, none: colors.primary }[expiryStatus(item.expiryDate)]
                    : colors.primary
                }
                title={item.title || typeLabel}
                subtitle={[
                  typeLabel,
                  item.number ? t('documents.numberPrefix', { number: item.number }) : null,
                  item.expiryDate ? `${t('expiryShared.expiryLabel')}: ${new Date(item.expiryDate).toLocaleDateString(dateLocale)}` : null,
                ]
                  .filter(Boolean)
                  .join(' • ')}
                onPress={() => navigation.navigate('DocumentForm', { docId: item.id })}
              />
            );
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1 }, container: { flex: 1, padding: 20 } });
