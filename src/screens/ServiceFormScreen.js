import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton } from '../components/UI';
import { toNumber } from '../utils/calculations';

export default function ServiceFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { activeVehicle, serviceEntries, serviceCrud, getParts } = useVehicles();
  const entryId = route.params?.entryId;
  const existing = serviceEntries.find((e) => e.id === entryId);
  const availableParts = getParts(activeVehicle?.id);

  const [date, setDate] = useState(existing?.date ? existing.date.slice(0, 10) : new Date().toISOString().slice(0, 10));
  const [mileage, setMileage] = useState(existing?.mileage ? String(existing.mileage) : '');
  const [garage, setGarage] = useState(existing?.garage || '');
  const [cost, setCost] = useState(existing?.cost ? String(existing.cost) : '');
  const [notes, setNotes] = useState(existing?.notes || '');
  const [selectedParts, setSelectedParts] = useState(existing?.partsUsed?.map((p) => p.partName) || []);
  const [nextMode, setNextMode] = useState(existing?.nextMode || 'none'); // none | km | date
  const [nextKm, setNextKm] = useState(existing?.nextKm ? String(existing.nextKm) : '');
  const [nextDate, setNextDate] = useState(existing?.nextDate || '');

  const togglePart = (name) => {
    setSelectedParts((prev) => (prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]));
  };

  const save = () => {
    const payload = {
      date,
      mileage: mileage ? toNumber(mileage) : null,
      garage,
      cost: cost ? toNumber(cost) : null,
      notes,
      partsUsed: selectedParts.map((partName) => ({ partName })),
      nextMode,
      nextKm: nextMode === 'km' && nextKm ? toNumber(nextKm) : null,
      nextDate: nextMode === 'date' && nextDate ? nextDate : null,
    };
    if (existing) {
      serviceCrud.update(existing.id, payload);
    } else {
      serviceCrud.add(activeVehicle.id, payload);
    }
    navigation.goBack();
  };

  const remove = () => {
    Alert.alert('Διαγραφή', 'Διαγραφή αυτού του service;', [
      { text: 'Άκυρο', style: 'cancel' },
      { text: 'Διαγραφή', style: 'destructive', onPress: () => { serviceCrud.remove(existing.id); navigation.goBack(); } },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <ScreenHeader title={existing ? 'Επεξεργασία service' : 'Νέο service'} right={<IconButton icon="close" onPress={() => navigation.goBack()} />} />

        <TextField label="Ημερομηνία" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
        <TextField label="Χιλιόμετρα" value={mileage} onChangeText={setMileage} keyboardType="number-pad" placeholder="π.χ. 45230" />
        <TextField label="Συνεργείο" value={garage} onChangeText={setGarage} placeholder="π.χ. Auto Service ΑΒΓ" />
        <TextField label="Κόστος (€)" value={cost} onChangeText={setCost} keyboardType="decimal-pad" placeholder="0.00" />

        <Text style={[styles.label, { color: colors.textMuted }]}>Ανταλλακτικά που χρησιμοποιήθηκαν</Text>
        <View style={styles.partsWrap}>
          {availableParts.map((p) => {
            const active = selectedParts.includes(p);
            return (
              <TouchableOpacity
                key={p}
                onPress={() => togglePart(p)}
                style={[
                  styles.partChip,
                  { backgroundColor: active ? colors.primary : colors.surfaceVariant, borderColor: active ? colors.primary : colors.border },
                ]}
              >
                {active ? <Ionicons name="checkmark" size={14} color={colors.onPrimary} style={{ marginRight: 4 }} /> : null}
                <Text style={{ color: active ? colors.onPrimary : colors.text, fontSize: 13, fontWeight: '600' }}>{p}</Text>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity onPress={() => navigation.navigate('Parts')} style={[styles.partChip, { borderColor: colors.primary, borderStyle: 'dashed' }]}>
            <Ionicons name="add" size={14} color={colors.primary} style={{ marginRight: 4 }} />
            <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '600' }}>Διαχείριση λίστας</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.label, { color: colors.textMuted, marginTop: 10 }]}>Επόμενο service</Text>
        <View style={styles.row}>
          {[
            { key: 'none', label: 'Χωρίς' },
            { key: 'km', label: 'Μετά από km' },
            { key: 'date', label: 'Σε ημερομηνία' },
          ].map((opt) => (
            <TouchableOpacity
              key={opt.key}
              onPress={() => setNextMode(opt.key)}
              style={[
                styles.modeChip,
                { backgroundColor: nextMode === opt.key ? colors.primary : colors.surfaceVariant, borderColor: nextMode === opt.key ? colors.primary : colors.border },
              ]}
            >
              <Text style={{ color: nextMode === opt.key ? colors.onPrimary : colors.text, fontWeight: '600', fontSize: 13 }}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {nextMode === 'km' ? (
          <TextField label="Επόμενο service σε (km)" value={nextKm} onChangeText={setNextKm} keyboardType="number-pad" placeholder="π.χ. 10000" />
        ) : null}
        {nextMode === 'date' ? (
          <TextField label="Επόμενο service στις" value={nextDate} onChangeText={setNextDate} placeholder="YYYY-MM-DD" />
        ) : null}

        <TextField label="Σημειώσεις" value={notes} onChangeText={setNotes} multiline placeholder="Προαιρετικά..." />

        <PrimaryButton title={existing ? 'Αποθήκευση' : 'Προσθήκη'} icon="checkmark" onPress={save} />
        {existing ? (
          <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
            <Text style={{ color: colors.danger, fontWeight: '700' }}>Διαγραφή service</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 8, marginLeft: 2, textTransform: 'uppercase', letterSpacing: 0.3 },
  partsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  partChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 100, borderWidth: 1 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  modeChip: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 100, borderWidth: 1 },
  deleteBtn: { alignItems: 'center', marginTop: 18, padding: 10 },
});
