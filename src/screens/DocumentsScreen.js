import React, { useMemo } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useVehicles } from '../context/VehicleContext';
import { sortByDateDesc, expiryStatus } from '../utils/calculations';
import { ScreenHeader, EmptyState, ListItem, IconButton } from '../components/UI';
import { DOC_TYPES } from '../data/constants';

export default function DocumentsScreen({ navigation }) {
  const { colors } = useTheme();
  const { activeVehicle, byVehicle, documentEntries } = useVehicles();
  const list = useMemo(() => sortByDateDesc(byVehicle(documentEntries), 'issueDate'), [documentEntries, activeVehicle]);

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}>
          <EmptyState icon="document-text-outline" title="Πρόσθεσε πρώτα ένα όχημα" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader
          title="Έγγραφα"
          subtitle="Βασικά στοιχεία, χωρίς αρχεία"
          right={<IconButton icon="add-circle" size={30} onPress={() => navigation.navigate('DocumentForm')} />}
        />
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={
            <EmptyState
              icon="document-text-outline"
              title="Δεν έχεις καταχωρήσει έγγραφα"
              message='Πάτησε το "+" για να προσθέσεις χειροκίνητα βασικά στοιχεία (άδεια κυκλοφορίας, ασφάλεια, κ.λπ.).'
            />
          }
          renderItem={({ item }) => {
            const typeLabel = DOC_TYPES.find((t) => t.key === item.type)?.label || 'Έγγραφο';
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
                  item.number ? `Αρ. ${item.number}` : null,
                  item.expiryDate ? `Λήξη: ${new Date(item.expiryDate).toLocaleDateString('el-GR')}` : null,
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
