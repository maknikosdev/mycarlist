import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField, ChipSelector } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton } from '../components/UI';
import { CAR_TIRE_POSITIONS, MOTO_TIRE_POSITIONS } from '../data/constants';
import { latestMileage, toNumber } from '../utils/calculations';

export default function TireFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { activeVehicle, tireEntries, tireCrud, fuelEntries, serviceEntries, byVehicle } = useVehicles();
  const entryId = route.params?.entryId;
  const existing = tireEntries.find((e) => e.id === entryId);
  const isMoto = activeVehicle?.type === 'moto';
  const positions = isMoto ? MOTO_TIRE_POSITIONS : CAR_TIRE_POSITIONS;

  const [position, setPosition] = useState(existing?.position || positions[0].key);
  const [brand, setBrand] = useState(existing?.brand || '');
  const [model, setModel] = useState(existing?.model || '');
  const [size, setSize] = useState(existing?.size || '');
  const [date, setDate] = useState(existing?.date ? existing.date.slice(0, 10) : new Date().toISOString().slice(0, 10));
  const [mileage, setMileage] = useState(existing?.mileage ? String(existing.mileage) : '');
  const [cost, setCost] = useState(existing?.cost ? String(existing.cost) : '');
  const [expectedKm, setExpectedKm] = useState(existing?.expectedKm ? String(existing.expectedKm) : '');

  const currentMileage = latestMileage(activeVehicle, byVehicle(fuelEntries), byVehicle(serviceEntries));
  const kmDriven = mileage && currentMileage !== null ? currentMileage - toNumber(mileage) : null;
  const kmRemaining = kmDriven !== null && expectedKm ? toNumber(expectedKm) - kmDriven : null;

  const save = () => {
    const payload = {
      position,
      brand,
      model,
      size,
      date,
      mileage: mileage ? toNumber(mileage) : null,
      cost: cost ? toNumber(cost) : null,
      expectedKm: expectedKm ? toNumber(expectedKm) : null,
    };
    if (existing) tireCrud.update(existing.id, payload);
    else tireCrud.add(activeVehicle.id, payload);
    navigation.goBack();
  };

  const remove = () => {
    Alert.alert('Διαγραφή', 'Διαγραφή αυτής της καταχώρησης;', [
      { text: 'Άκυρο', style: 'cancel' },
      { text: 'Διαγραφή', style: 'destructive', onPress: () => { tireCrud.remove(existing.id); navigation.goBack(); } },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <ScreenHeader
          title={existing ? 'Επεξεργασία καταχώρησης' : isMoto ? 'Νέο λάστιχο' : 'Νέα καταχώρηση ελαστικών'}
          right={<IconButton icon="close" onPress={() => navigation.goBack()} />}
        />

        <ChipSelector label="Θέση" options={positions} value={position} onChange={setPosition} />
        <TextField label="Μάρκα" value={brand} onChangeText={setBrand} placeholder="π.χ. Michelin" />
        <TextField label="Μοντέλο" value={model} onChangeText={setModel} placeholder="π.χ. Pilot Sport" />
        <TextField label="Διάσταση" value={size} onChangeText={setSize} placeholder={isMoto ? 'π.χ. 120/70-15' : 'π.χ. 205/55R16'} />
        <TextField label="Ημερομηνία" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
        <TextField label="Χιλιόμετρα τοποθέτησης" value={mileage} onChangeText={setMileage} keyboardType="number-pad" placeholder="π.χ. 40000" />
        <TextField label="Κόστος (€)" value={cost} onChangeText={setCost} keyboardType="decimal-pad" placeholder="0.00" />
        <TextField label="Αναμενόμενα km διάρκειας" value={expectedKm} onChangeText={setExpectedKm} keyboardType="number-pad" placeholder="π.χ. 40000" />

        {kmDriven !== null ? (
          <View style={[styles.infoBox, { backgroundColor: colors.surfaceVariant }]}>
            <Text style={{ color: colors.text, fontWeight: '600' }}>
              Έχουν διανυθεί {kmDriven.toLocaleString('el-GR')} km
            </Text>
            {kmRemaining !== null ? (
              <Text style={{ color: colors.textMuted, marginTop: 4 }}>
                Απομένουν περίπου {Math.max(kmRemaining, 0).toLocaleString('el-GR')} km
              </Text>
            ) : null}
          </View>
        ) : null}

        <PrimaryButton title={existing ? 'Αποθήκευση' : 'Προσθήκη'} icon="checkmark" onPress={save} />
        {existing ? (
          <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
            <Text style={{ color: colors.danger, fontWeight: '700' }}>Διαγραφή</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  infoBox: { padding: 14, borderRadius: 14, marginBottom: 16 },
  deleteBtn: { alignItems: 'center', marginTop: 18, padding: 10 },
});
