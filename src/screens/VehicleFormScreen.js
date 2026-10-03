import React, { useState } from 'react';
import { ScrollView, View, StyleSheet, Alert, TouchableOpacity, Text, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField, ChipSelector } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton } from '../components/UI';
import { getVehicleTypes, getFuelTypes } from '../data/constants';
import { toNumber } from '../utils/calculations';

export default function VehicleFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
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
        Alert.alert(t('vehicle.limitTitle'), t('vehicle.supportsUpTo'));
        return;
      }
      navigation.goBack();
    }
  };

  const confirmDelete = () => {
    Alert.alert(
      t('vehicle.deleteTitle'),
      t('vehicle.deleteMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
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
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            title={existing ? t('vehicle.editTitle') : t('vehicle.newTitle')}
            right={<IconButton icon="close" onPress={() => navigation.goBack()} />}
          />

          {atLimit ? (
            <Text style={{ color: colors.danger, marginBottom: 12 }}>
              {t('vehicle.limitReached', { n: maxVehicles })}
            </Text>
          ) : null}

          <ChipSelector label={t('vehicle.type')} options={getVehicleTypes(t)} value={type} onChange={setType} />
          <TextField label={t('vehicle.brand')} value={brand} onChangeText={setBrand} placeholder={isMoto ? t('vehicle.brandPhMoto') : t('vehicle.brandPhCar')} />
          <TextField label={t('vehicle.model')} value={model} onChangeText={setModel} placeholder={isMoto ? t('vehicle.modelPhMoto') : t('vehicle.modelPhCar')} />
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <TextField label={t('vehicle.year')} value={year} onChangeText={setYear} placeholder="2020" keyboardType="number-pad" />
            </View>
            <View style={{ flex: 1 }}>
              <TextField label={t('vehicle.cc')} value={cc} onChangeText={setCc} placeholder={isMoto ? t('vehicle.ccPhMoto') : t('vehicle.ccPhCar')} keyboardType="number-pad" />
            </View>
          </View>
          <TextField label={t('vehicle.plate')} value={plate} onChangeText={setPlate} placeholder="ΑΒΓ-1234" />
          <TextField label={t('vehicle.vin')} value={vin} onChangeText={setVin} placeholder={t('vehicle.vinPh')} />
          <ChipSelector label={t('vehicle.fuel')} options={getFuelTypes(t)} value={fuelType} onChange={setFuelType} />
          <TextField
            label={t('vehicle.mileage')}
            value={mileage}
            onChangeText={setMileage}
            placeholder={t('vehicle.mileagePh')}
            keyboardType="number-pad"
          />

          <PrimaryButton title={existing ? t('common.saveChanges') : t('vehicle.addBtn')} icon="checkmark" onPress={save} disabled={atLimit} />

          {existing ? (
            <TouchableOpacity onPress={confirmDelete} style={styles.deleteBtn}>
              <Text style={{ color: colors.danger, fontWeight: '700' }}>{t('vehicle.deleteBtn')}</Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  row: { flexDirection: 'row' },
  deleteBtn: { alignItems: 'center', marginTop: 18, padding: 10 },
});
