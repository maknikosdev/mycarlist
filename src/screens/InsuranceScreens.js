import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField, ChipSelector } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton, EmptyState, ListItem } from '../components/UI';
import { sortByDateDesc, expiryStatus, toNumber } from '../utils/calculations';
import { NOTIFY_MODE_OPTIONS, LEAD_TIME_OPTIONS } from '../data/constants';
import { scheduleExpiryNotifications, cancelExpiryNotifications } from '../utils/notifications';

export function InsuranceListScreen({ navigation }) {
  const { colors } = useTheme();
  const { activeVehicle, byVehicle, insuranceEntries } = useVehicles();
  const list = useMemo(() => sortByDateDesc(byVehicle(insuranceEntries), 'end'), [insuranceEntries, activeVehicle]);

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}><EmptyState icon="shield-checkmark-outline" title="Πρόσθεσε πρώτα ένα όχημα" /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader title="Ασφάλεια" right={<IconButton icon="add-circle" size={30} onPress={() => navigation.navigate('InsuranceForm')} />} />
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={<EmptyState icon="shield-checkmark-outline" title="Δεν υπάρχουν συμβόλαια ασφάλειας" />}
          renderItem={({ item }) => (
            <ListItem
              icon="shield-checkmark-outline"
              iconColor={
                item.end
                  ? { ok: colors.success, soon: colors.warning, urgent: colors.danger, expired: colors.danger, none: colors.primary }[expiryStatus(item.end)]
                  : colors.primary
              }
              title={item.company || 'Ασφαλιστική εταιρεία'}
              subtitle={[
                item.end ? `Λήξη: ${new Date(item.end).toLocaleDateString('el-GR')}` : null,
                item.cost ? `${Number(item.cost).toFixed(2)} €` : null,
              ].filter(Boolean).join(' • ')}
              onPress={() => navigation.navigate('InsuranceForm', { entryId: item.id })}
            />
          )}
        />
      </View>
    </SafeAreaView>
  );
}

export function InsuranceFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { activeVehicle, insuranceEntries, insuranceCrud } = useVehicles();
  const entryId = route.params?.entryId;
  const existing = insuranceEntries.find((e) => e.id === entryId);

  const initialLeadKey = existing?.notifyLeadDays
    ? LEAD_TIME_OPTIONS.some((o) => o.key === String(existing.notifyLeadDays))
      ? String(existing.notifyLeadDays)
      : 'custom'
    : '7';

  const [company, setCompany] = useState(existing?.company || '');
  const [contract, setContract] = useState(existing?.contract || '');
  const [start, setStart] = useState(existing?.start ? existing.start.slice(0, 10) : '');
  const [end, setEnd] = useState(existing?.end ? existing.end.slice(0, 10) : '');
  const [cost, setCost] = useState(existing?.cost ? String(existing.cost) : '');
  const [notifyMode, setNotifyMode] = useState(existing?.notifyMode || 'auto');
  const [leadTimeKey, setLeadTimeKey] = useState(initialLeadKey);
  const [customDays, setCustomDays] = useState(
    existing && initialLeadKey === 'custom' ? String(existing.notifyLeadDays) : ''
  );

  const save = () => {
    const notifyLeadDays =
      notifyMode === 'custom' ? (leadTimeKey === 'custom' ? toNumber(customDays) || 7 : Number(leadTimeKey)) : null;
    const payload = { company, contract, start, end, cost: cost ? toNumber(cost) : null, notifyMode, notifyLeadDays };

    let id;
    if (existing) {
      id = existing.id;
      insuranceCrud.update(existing.id, payload);
    } else {
      id = insuranceCrud.add(activeVehicle.id, payload);
    }

    scheduleExpiryNotifications({ id, expiryDate: end, kindLabel: 'Ασφάλεια', notifyMode, notifyLeadDays });
    navigation.goBack();
  };

  const remove = () => {
    cancelExpiryNotifications(existing.id);
    insuranceCrud.remove(existing.id);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.formContainer}>
        <ScreenHeader title={existing ? 'Επεξεργασία ασφάλειας' : 'Νέο συμβόλαιο ασφάλειας'} right={<IconButton icon="close" onPress={() => navigation.goBack()} />} />
        <TextField label="Ασφαλιστική εταιρεία" value={company} onChangeText={setCompany} placeholder="π.χ. Interamerican" />
        <TextField label="Αριθμός συμβολαίου" value={contract} onChangeText={setContract} placeholder="π.χ. 123456789" />
        <TextField label="Έναρξη" value={start} onChangeText={setStart} placeholder="YYYY-MM-DD" />
        <TextField label="Λήξη" value={end} onChangeText={setEnd} placeholder="YYYY-MM-DD" />
        <TextField label="Κόστος (€)" value={cost} onChangeText={setCost} keyboardType="decimal-pad" placeholder="0.00" />

        <ChipSelector label="Ειδοποίηση λήξης" options={NOTIFY_MODE_OPTIONS} value={notifyMode} onChange={setNotifyMode} />
        {notifyMode === 'custom' ? (
          <>
            <ChipSelector label="Ειδοποίηση πριν από" options={LEAD_TIME_OPTIONS} value={leadTimeKey} onChange={setLeadTimeKey} />
            {leadTimeKey === 'custom' ? (
              <TextField label="Ημέρες πριν" value={customDays} onChangeText={setCustomDays} keyboardType="number-pad" placeholder="π.χ. 3" />
            ) : null}
          </>
        ) : null}

        <PrimaryButton title={existing ? 'Αποθήκευση' : 'Προσθήκη'} icon="checkmark" onPress={save} />
        {existing ? (
          <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
            <Text style={{ color: colors.danger, fontWeight: '700' }}>Διαγραφή συμβολαίου</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 20 },
  formContainer: { padding: 20, paddingBottom: 60 },
  deleteBtn: { alignItems: 'center', marginTop: 18, padding: 10 },
});
