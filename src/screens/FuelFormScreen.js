import React, { useState } from 'react';
import { ScrollView, StyleSheet, Alert, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField, ChipSelector } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton } from '../components/UI';
import { FUEL_TYPES, PETROL_QUALITIES, DIESEL_QUALITIES } from '../data/constants';
import { toNumber } from '../utils/calculations';

export default function FuelFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { activeVehicle, fuelEntries, fuelCrud } = useVehicles();
  const entryId = route.params?.entryId;
  const existing = fuelEntries.find((e) => e.id === entryId);

  const [fuelType, setFuelType] = useState(existing?.fuelType || activeVehicle?.fuelType || 'petrol');
  const [quality, setQuality] = useState(existing?.quality || '');
  const [customQuality, setCustomQuality] = useState(
    existing?.quality && !PETROL_QUALITIES.includes(existing.quality) && !DIESEL_QUALITIES.includes(existing.quality)
      ? existing.quality
      : ''
  );
  const [date, setDate] = useState(existing?.date ? existing.date.slice(0, 10) : new Date().toISOString().slice(0, 10));
  const [mileage, setMileage] = useState(existing?.mileage ? String(existing.mileage) : '');
  const [station, setStation] = useState(existing?.station || '');
  const [pricePerLiter, setPricePerLiter] = useState(existing?.pricePerLiter ? String(existing.pricePerLiter) : '');
  const [liters, setLiters] = useState(existing?.liters ? String(existing.liters) : '');
  const [totalCost, setTotalCost] = useState(existing?.totalCost ? String(existing.totalCost) : '');
  const [kwh, setKwh] = useState(existing?.kwh ? String(existing.kwh) : '');
  const [pricePerKwh, setPricePerKwh] = useState(existing?.pricePerKwh ? String(existing.pricePerKwh) : '');
  const [notes, setNotes] = useState(existing?.notes || '');

  const isElectric = fuelType === 'electric';
  const isPetrol = fuelType === 'petrol';
  const isDiesel = fuelType === 'diesel';

  const save = () => {
    const finalQuality = customQuality || quality || null;
    const payload = {
      fuelType,
      quality: isPetrol || isDiesel ? finalQuality : null,
      date,
      mileage: mileage ? toNumber(mileage) : null,
      station,
      notes,
      pricePerLiter: !isElectric && pricePerLiter ? toNumber(pricePerLiter) : null,
      liters: !isElectric && liters ? toNumber(liters) : null,
      kwh: isElectric && kwh ? toNumber(kwh) : null,
      pricePerKwh: isElectric && pricePerKwh ? toNumber(pricePerKwh) : null,
      totalCost: totalCost ? toNumber(totalCost) : null,
    };
    if (existing) {
      fuelCrud.update(existing.id, payload);
    } else {
      fuelCrud.add(activeVehicle.id, payload);
    }
    navigation.goBack();
  };

  const remove = () => {
    Alert.alert('Διαγραφή', 'Διαγραφή αυτού του ανεφοδιασμού;', [
      { text: 'Άκυρο', style: 'cancel' },
      { text: 'Διαγραφή', style: 'destructive', onPress: () => { fuelCrud.remove(existing.id); navigation.goBack(); } },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <ScreenHeader title={existing ? 'Επεξεργασία ανεφοδιασμού' : 'Νέος ανεφοδιασμός'} right={<IconButton icon="close" onPress={() => navigation.goBack()} />} />

        <ChipSelector label="Καύσιμο" options={FUEL_TYPES} value={fuelType} onChange={setFuelType} />

        {isPetrol && (
          <>
            <ChipSelector
              label="Ποιότητα βενζίνης"
              options={PETROL_QUALITIES.map((q) => ({ key: q, label: q }))}
              value={quality}
              onChange={(v) => { setQuality(v); setCustomQuality(''); }}
            />
            <TextField label="Ή ελεύθερη καταχώρηση" value={customQuality} onChangeText={setCustomQuality} placeholder="π.χ. Premium 100" />
          </>
        )}

        {isDiesel && (
          <>
            <ChipSelector
              label="Ποιότητα Diesel"
              options={DIESEL_QUALITIES.map((q) => ({ key: q, label: q }))}
              value={quality}
              onChange={(v) => { setQuality(v); setCustomQuality(''); }}
            />
            <TextField label="Ή ελεύθερη καταχώρηση" value={customQuality} onChangeText={setCustomQuality} placeholder="π.χ. GTL" />
          </>
        )}

        <TextField label="Ημερομηνία" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
        <TextField label="Χιλιόμετρα" value={mileage} onChangeText={setMileage} placeholder="π.χ. 45230" keyboardType="number-pad" />
        <TextField label="Πρατήριο" value={station} onChangeText={setStation} placeholder="π.χ. Shell" />

        {isElectric ? (
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <TextField label="kWh" value={kwh} onChangeText={setKwh} keyboardType="decimal-pad" placeholder="0" />
            </View>
            <View style={{ flex: 1 }}>
              <TextField label="Κόστος ανά kWh" value={pricePerKwh} onChangeText={setPricePerKwh} keyboardType="decimal-pad" placeholder="0.00" />
            </View>
          </View>
        ) : (
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <TextField label="Τιμή λίτρου" value={pricePerLiter} onChangeText={setPricePerLiter} keyboardType="decimal-pad" placeholder="0.00" />
            </View>
            <View style={{ flex: 1 }}>
              <TextField label="Συνολικά λίτρα" value={liters} onChangeText={setLiters} keyboardType="decimal-pad" placeholder="0.00" />
            </View>
          </View>
        )}

        <TextField label="Συνολικό ποσό (€)" value={totalCost} onChangeText={setTotalCost} keyboardType="decimal-pad" placeholder="0.00" />

        <TextField label="Σημειώσεις" value={notes} onChangeText={setNotes} multiline placeholder="Προαιρετικά..." />

        <PrimaryButton title={existing ? 'Αποθήκευση' : 'Προσθήκη'} icon="checkmark" onPress={save} />
        {existing ? (
          <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
            <Text style={{ color: colors.danger, fontWeight: '700' }}>Διαγραφή εγγραφής</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  row: { flexDirection: 'row' },
  deleteBtn: { alignItems: 'center', marginTop: 18, padding: 10 },
});
