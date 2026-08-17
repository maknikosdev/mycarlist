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

function useKindConfig(kind) {
  const ctx = useVehicles();
  if (kind === 'emissions') {
    return { entries: ctx.emissionsEntries, crud: ctx.emissionsCrud, title: 'Κάρτα Καυσαερίων', icon: 'cloud-outline' };
  }
  return { entries: ctx.kteoEntries, crud: ctx.kteoCrud, title: 'ΚΤΕΟ', icon: 'checkmark-done-circle-outline' };
}

export function ExpiryListScreen({ navigation, route }) {
  const kind = route.params?.kind || 'kteo';
  const { colors } = useTheme();
  const { activeVehicle, byVehicle } = useVehicles();
  const { entries, title, icon } = useKindConfig(kind);
  const list = useMemo(() => sortByDateDesc(byVehicle(entries), 'expiry'), [entries, activeVehicle]);

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}><EmptyState icon={icon} title="Πρόσθεσε πρώτα ένα όχημα" /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader
          title={title}
          right={<IconButton icon="add-circle" size={30} onPress={() => navigation.navigate('ExpiryForm', { kind })} />}
        />
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={<EmptyState icon={icon} title={`Δεν υπάρχουν καταχωρήσεις ${title}`} />}
          renderItem={({ item }) => (
            <ListItem
              icon={icon}
              iconColor={
                item.expiry
                  ? { ok: colors.success, soon: colors.warning, urgent: colors.danger, expired: colors.danger, none: colors.primary }[expiryStatus(item.expiry)]
                  : colors.primary
              }
              title={item.expiry ? `Λήξη: ${new Date(item.expiry).toLocaleDateString('el-GR')}` : 'Χωρίς ημερομηνία λήξης'}
              subtitle={[
                item.date ? `Έκδοση: ${new Date(item.date).toLocaleDateString('el-GR')}` : null,
                item.cost ? `${Number(item.cost).toFixed(2)} €` : null,
              ].filter(Boolean).join(' • ')}
              onPress={() => navigation.navigate('ExpiryForm', { kind, entryId: item.id })}
            />
          )}
        />
      </View>
    </SafeAreaView>
  );
}

export function ExpiryFormScreen({ navigation, route }) {
  const kind = route.params?.kind || 'kteo';
  const entryId = route.params?.entryId;
  const { colors } = useTheme();
  const { activeVehicle } = useVehicles();
  const { entries, crud, title } = useKindConfig(kind);
  const existing = entries.find((e) => e.id === entryId);

  const initialLeadKey = existing?.notifyLeadDays
    ? LEAD_TIME_OPTIONS.some((o) => o.key === String(existing.notifyLeadDays))
      ? String(existing.notifyLeadDays)
      : 'custom'
    : '7';

  const [date, setDate] = useState(existing?.date ? existing.date.slice(0, 10) : '');
  const [expiry, setExpiry] = useState(existing?.expiry ? existing.expiry.slice(0, 10) : '');
  const [cost, setCost] = useState(existing?.cost ? String(existing.cost) : '');
  const [notes, setNotes] = useState(existing?.notes || '');
  const [notifyMode, setNotifyMode] = useState(existing?.notifyMode || 'auto');
  const [leadTimeKey, setLeadTimeKey] = useState(initialLeadKey);
  const [customDays, setCustomDays] = useState(
    existing && initialLeadKey === 'custom' ? String(existing.notifyLeadDays) : ''
  );

  const save = () => {
    const notifyLeadDays =
      notifyMode === 'custom' ? (leadTimeKey === 'custom' ? toNumber(customDays) || 7 : Number(leadTimeKey)) : null;
    const payload = { date, expiry, cost: cost ? toNumber(cost) : null, notes, notifyMode, notifyLeadDays };

    let id;
    if (existing) {
      id = existing.id;
      crud.update(existing.id, payload);
    } else {
      id = crud.add(activeVehicle.id, payload);
    }

    scheduleExpiryNotifications({ id, expiryDate: expiry, kindLabel: title, notifyMode, notifyLeadDays });
    navigation.goBack();
  };

  const remove = () => {
    cancelExpiryNotifications(existing.id);
    crud.remove(existing.id);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.formContainer}>
        <ScreenHeader title={existing ? `Επεξεργασία ${title}` : `Νέα καταχώρηση ${title}`} right={<IconButton icon="close" onPress={() => navigation.goBack()} />} />
        <TextField label="Ημερομηνία έκδοσης" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
        <TextField label="Ημερομηνία λήξης" value={expiry} onChangeText={setExpiry} placeholder="YYYY-MM-DD" />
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

        <TextField label="Παρατηρήσεις" value={notes} onChangeText={setNotes} multiline placeholder="Προαιρετικά..." />
        <PrimaryButton title={existing ? 'Αποθήκευση' : 'Προσθήκη'} icon="checkmark" onPress={save} />
        {existing ? (
          <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
            <Text style={{ color: colors.danger, fontWeight: '700' }}>Διαγραφή καταχώρησης</Text>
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
