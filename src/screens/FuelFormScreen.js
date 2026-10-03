import React, { useState } from 'react';
import { ScrollView, StyleSheet, Alert, View, Text, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField, ChipSelector } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton } from '../components/UI';
import { getFuelTypes, PETROL_QUALITIES, getDieselQualities } from '../data/constants';
import { toNumber } from '../utils/calculations';

export default function FuelFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { activeVehicle, fuelEntries, fuelCrud } = useVehicles();
  const entryId = route.params?.entryId;
  const existing = fuelEntries.find((e) => e.id === entryId);
  const dieselQualities = getDieselQualities(t);

  const [fuelType, setFuelType] = useState(existing?.fuelType || activeVehicle?.fuelType || 'petrol');
  const [quality, setQuality] = useState(existing?.quality || '');
  const [customQuality, setCustomQuality] = useState(
    existing?.quality && !PETROL_QUALITIES.includes(existing.quality) && !dieselQualities.includes(existing.quality)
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
    Alert.alert(t('common.delete'), t('fuel.deleteConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => { fuelCrud.remove(existing.id); navigation.goBack(); } },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <ScreenHeader title={existing ? t('fuel.editTitle') : t('fuel.newTitle')} right={<IconButton icon="close" onPress={() => navigation.goBack()} />} />

          <ChipSelector label={t('vehicle.fuel')} options={getFuelTypes(t)} value={fuelType} onChange={setFuelType} />

          {isPetrol && (
            <>
              <ChipSelector
                label={t('fuel.quality')}
                options={PETROL_QUALITIES.map((q) => ({ key: q, label: q }))}
                value={quality}
                onChange={(v) => { setQuality(v); setCustomQuality(''); }}
              />
              <TextField label={t('fuel.freeEntry')} value={customQuality} onChangeText={setCustomQuality} placeholder={t('fuel.freeEntryPhPetrol')} />
            </>
          )}

          {isDiesel && (
            <>
              <ChipSelector
                label={t('fuel.qualityDiesel')}
                options={dieselQualities.map((q) => ({ key: q, label: q }))}
                value={quality}
                onChange={(v) => { setQuality(v); setCustomQuality(''); }}
              />
              <TextField label={t('fuel.freeEntry')} value={customQuality} onChangeText={setCustomQuality} placeholder={t('fuel.freeEntryPhDiesel')} />
            </>
          )}

          <TextField label={t('common.date')} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
          <TextField label={t('vehicle.mileage')} value={mileage} onChangeText={setMileage} placeholder={t('fuel.mileagePh')} keyboardType="number-pad" />
          <TextField label={t('fuel.station')} value={station} onChangeText={setStation} placeholder={t('fuel.stationPh')} />

          {isElectric ? (
            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <TextField label={t('fuel.kwh')} value={kwh} onChangeText={setKwh} keyboardType="decimal-pad" placeholder="0" />
              </View>
              <View style={{ flex: 1 }}>
                <TextField label={t('fuel.pricePerKwh')} value={pricePerKwh} onChangeText={setPricePerKwh} keyboardType="decimal-pad" placeholder="0.00" />
              </View>
            </View>
          ) : (
            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <TextField label={t('fuel.pricePerLiter')} value={pricePerLiter} onChangeText={setPricePerLiter} keyboardType="decimal-pad" placeholder="0.00" />
              </View>
              <View style={{ flex: 1 }}>
                <TextField label={t('fuel.totalLiters')} value={liters} onChangeText={setLiters} keyboardType="decimal-pad" placeholder="0.00" />
              </View>
            </View>
          )}

          <TextField label={t('fuel.totalAmount')} value={totalCost} onChangeText={setTotalCost} keyboardType="decimal-pad" placeholder="0.00" />

          <TextField label={t('common.notes')} value={notes} onChangeText={setNotes} multiline placeholder={t('common.notesPlaceholder')} />

          <PrimaryButton title={existing ? t('common.save') : t('common.add')} icon="checkmark" onPress={save} />
          {existing ? (
            <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
              <Text style={{ color: colors.danger, fontWeight: '700' }}>{t('fuel.deleteEntry')}</Text>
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
