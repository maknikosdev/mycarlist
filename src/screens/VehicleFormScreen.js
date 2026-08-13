import React, { useState } from 'react';
import { ScrollView, View, StyleSheet, Alert, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField, ChipSelector } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton } from '../components/UI';
import { VEHICLE_TYPES, FUEL_TYPES } from '../data/constants';
import { toNumber } from '../utils/calculations';

export default function VehicleFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { vehicles, addVehicle, updateVehicle, deleteVehicle, maxVehicles } = useVehicles();
  const editingId = route.params?.vehicleId;
  const existing = vehicles.find((v) => v.id === editingId);

  const [type, setType] = useState(existing?.type || 'car');
  const [brand, setBrand] = useState(existing?.brand || '');
  const [model, setModel] = useState(existing?.model || '');
  const [year, setYear] = useState(existing?.year || '');
  const [cc, setCc] = useState(existing?.cc || '');
  const [plate, setPlate] = useState(existing?.plate || '');
  const [vin, setVin] = useState(existing?.vin || '');
  const [fuelType, setFuelType] = useState(existing?.fuelType || 'petrol');
  const [mileage, setMileage] = useState(existing?.mileage ? String(existing.mileage) : '');

  const isMoto = type === 'moto';
  const atLimit = !existing && vehicles.length >= maxVehicles;

  const save = () => {
    const payload = {
      type,
      brand,
      model,
      year: year ? String(toNumber(year) ?? year) : '',
      cc: cc ? String(toNumber(cc) ?? cc) : '',
      plate,
      vin,
      fuelType,
      mileage: mileage ? toNumber(mileage) : null,
    };
    if (existing) {
      updateVehicle(existing.id, payload);
      navigation.goBack();
    } else {
      const res = addVehicle(payload);
      if (!res.ok) {
        Alert.alert('Όριο οχημάτων', 'Το MyCarList υποστηρίζει έως 2 οχήματα.');
        return;
      }
      navigation.goBack();
    }
  };

  const confirmDelete = () => {
    Alert.alert(
      'Διαγραφή οχήματος',
      'Θα διαγραφούν όλα τα δεδομένα αυτού του οχήματος (καύσιμα, service, ελαστικά, έγγραφα κ.λπ.). Η ενέργεια δεν αναιρείται.',
      [
        { text: 'Άκυρο', style: 'cancel' },
        {
          text: 'Διαγραφή',
          style: 'destructive',
          onPress: () => {
            deleteVehicle(existing.id);
            navigation.popToTop();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <ScreenHeader
          title={existing ? 'Επεξεργασία οχήματος' : 'Νέο όχημα'}
          right={<IconButton icon="close" onPress={() => navigation.goBack()} />}
        />

        {atLimit ? (
          <Text style={{ color: colors.danger, marginBottom: 12 }}>
            Έχεις ήδη {maxVehicles} οχήματα. Διάγραψε κάποιο για να προσθέσεις νέο.
          </Text>
        ) : null}

        <ChipSelector label="Τύπος οχήματος" options={VEHICLE_TYPES} value={type} onChange={setType} />
        <TextField label="Μάρκα" value={brand} onChangeText={setBrand} placeholder={isMoto ? 'π.χ. Honda' : 'π.χ. Toyota'} />
        <TextField label="Μοντέλο" value={model} onChangeText={setModel} placeholder={isMoto ? 'π.χ. PCX 125' : 'π.χ. Corolla'} />
        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <TextField label="Έτος" value={year} onChangeText={setYear} placeholder="2020" keyboardType="number-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <TextField label="Κυβικά" value={cc} onChangeText={setCc} placeholder={isMoto ? '125' : '1600'} keyboardType="number-pad" />
          </View>
        </View>
        <TextField label="Πινακίδα" value={plate} onChangeText={setPlate} placeholder="ΑΒΓ-1234" />
        <TextField label="VIN" value={vin} onChangeText={setVin} placeholder="Αριθμός πλαισίου" />
        <ChipSelector label="Καύσιμο" options={FUEL_TYPES} value={fuelType} onChange={setFuelType} />
        <TextField
          label="Συνολικά χιλιόμετρα"
          value={mileage}
          onChangeText={setMileage}
          placeholder="π.χ. 45000"
          keyboardType="number-pad"
        />

        <PrimaryButton title={existing ? 'Αποθήκευση αλλαγών' : 'Προσθήκη οχήματος'} icon="checkmark" onPress={save} disabled={atLimit} />

        {existing ? (
          <TouchableOpacity onPress={confirmDelete} style={styles.deleteBtn}>
            <Text style={{ color: colors.danger, fontWeight: '700' }}>Διαγραφή οχήματος</Text>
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
