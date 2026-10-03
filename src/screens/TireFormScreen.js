import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Text, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField, ChipSelector } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton } from '../components/UI';
import { getCarTirePositions, getMotoTirePositions } from '../data/constants';
import { latestMileage, toNumber } from '../utils/calculations';

export default function TireFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
  const { activeVehicle, tireEntries, tireCrud, fuelEntries, serviceEntries, byVehicle } = useVehicles();
  const entryId = route.params?.entryId;
  const renewFromId = route.params?.renewFromId;
  const existing = tireEntries.find((e) => e.id === entryId);
  // Ανανέωση: νέα καταχώρηση ελαστικού, με προσυμπληρωμένη θέση/μάρκα/
  // μοντέλο/διάσταση/αναμενόμενα km από την προηγούμενη καταχώρηση στην
  // ίδια θέση — ο χρήστης βάζει μόνο τα νέα χιλιόμετρα τοποθέτησης.
  const renewSource = !existing && renewFromId ? tireEntries.find((e) => e.id === renewFromId) : null;
  const source = existing || renewSource;
  const isMoto = activeVehicle?.type === 'moto';
  const positions = isMoto ? getMotoTirePositions(t) : getCarTirePositions(t);

  const [position, setPosition] = useState(source?.position || positions[0].key);
  const [brand, setBrand] = useState(source?.brand || '');
  const [model, setModel] = useState(source?.model || '');
  const [size, setSize] = useState(source?.size || '');
  const [date, setDate] = useState(existing?.date ? existing.date.slice(0, 10) : new Date().toISOString().slice(0, 10));
  const [mileage, setMileage] = useState(existing?.mileage ? String(existing.mileage) : '');
  const [cost, setCost] = useState(existing?.cost ? String(existing.cost) : '');
  const [expectedKm, setExpectedKm] = useState(source?.expectedKm ? String(source.expectedKm) : '');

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
    Alert.alert(t('common.delete'), t('tires.deleteConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => { tireCrud.remove(existing.id); navigation.goBack(); } },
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
          <ScreenHeader
            title={
              existing
                ? t('tires.editTitle')
                : renewSource
                ? (isMoto ? t('tires.renewTitleMoto') : t('tires.renewTitleCar'))
                : (isMoto ? t('tires.newTitleMoto') : t('tires.newTitleCar'))
            }
            right={<IconButton icon="close" onPress={() => navigation.goBack()} />}
          />
          {renewSource ? (
            <View style={[styles.infoBox, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={{ color: colors.textMuted, fontSize: 13 }}>{t('tires.renewHint')}</Text>
            </View>
          ) : null}

          <ChipSelector label={t('tires.position')} options={positions} value={position} onChange={setPosition} />
          <TextField label={t('tires.brand')} value={brand} onChangeText={setBrand} placeholder={t('tires.brandPh')} />
          <TextField label={t('tires.model')} value={model} onChangeText={setModel} placeholder={t('tires.modelPh')} />
          <TextField label={t('tires.size')} value={size} onChangeText={setSize} placeholder={isMoto ? t('tires.sizePhMoto') : t('tires.sizePhCar')} />
          <TextField label={t('common.date')} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
          <TextField label={t('tires.mileageFitted')} value={mileage} onChangeText={setMileage} keyboardType="number-pad" placeholder={t('tires.mileageFittedPh')} />
          <TextField label={t('common.cost')} value={cost} onChangeText={setCost} keyboardType="decimal-pad" placeholder="0.00" />
          <TextField label={t('tires.expectedKm')} value={expectedKm} onChangeText={setExpectedKm} keyboardType="number-pad" placeholder={t('tires.expectedKmPh')} />

          {kmDriven !== null ? (
            <View style={[styles.infoBox, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={{ color: colors.text, fontWeight: '600' }}>
                {t('tires.kmDriven', { km: kmDriven.toLocaleString(dateLocale) })}
              </Text>
              {kmRemaining !== null ? (
                <Text style={{ color: colors.textMuted, marginTop: 4 }}>
                  {t('tires.kmRemaining', { km: Math.max(kmRemaining, 0).toLocaleString(dateLocale) })}
                </Text>
              ) : null}
            </View>
          ) : null}

          <PrimaryButton title={existing ? t('common.save') : t('common.add')} icon="checkmark" onPress={save} />
          {existing ? (
            <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
              <Text style={{ color: colors.danger, fontWeight: '700' }}>{t('common.delete')}</Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  infoBox: { padding: 14, borderRadius: 14, marginBottom: 16 },
  deleteBtn: { alignItems: 'center', marginTop: 18, padding: 10 },
});
