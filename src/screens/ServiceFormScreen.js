import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Text, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton } from '../components/UI';
import { toNumber } from '../utils/calculations';

export default function ServiceFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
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

  const NEXT_MODE_OPTIONS = [
    { key: 'none', label: t('common.none') },
    { key: 'km', label: t('service.afterKm') },
    { key: 'date', label: t('service.onDate') },
  ];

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
    Alert.alert(t('common.delete'), t('service.deleteConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => { serviceCrud.remove(existing.id); navigation.goBack(); } },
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
          <ScreenHeader title={existing ? t('service.editTitle') : t('service.newTitle')} right={<IconButton icon="close" onPress={() => navigation.goBack()} />} />

          <TextField label={t('common.date')} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
          <TextField label={t('vehicle.mileage')} value={mileage} onChangeText={setMileage} keyboardType="number-pad" placeholder={t('service.mileagePh')} />
          <TextField label={t('service.garage')} value={garage} onChangeText={setGarage} placeholder={t('service.garagePh')} />
          <TextField label={t('common.cost')} value={cost} onChangeText={setCost} keyboardType="decimal-pad" placeholder="0.00" />

          <Text style={[styles.label, { color: colors.textMuted }]}>{t('service.partsUsed')}</Text>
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
              <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '600' }}>{t('service.manageList')}</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.label, { color: colors.textMuted, marginTop: 10 }]}>{t('service.nextService')}</Text>
          <View style={styles.row}>
            {NEXT_MODE_OPTIONS.map((opt) => (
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
            <TextField label={t('service.nextServiceKm')} value={nextKm} onChangeText={setNextKm} keyboardType="number-pad" placeholder={t('service.nextServiceKmPh')} />
          ) : null}
          {nextMode === 'date' ? (
            <TextField label={t('service.nextServiceDate')} value={nextDate} onChangeText={setNextDate} placeholder="YYYY-MM-DD" />
          ) : null}

          <TextField label={t('common.notes')} value={notes} onChangeText={setNotes} multiline placeholder={t('common.notesPlaceholder')} />

          <PrimaryButton title={existing ? t('common.save') : t('common.add')} icon="checkmark" onPress={save} />
          {existing ? (
            <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
              <Text style={{ color: colors.danger, fontWeight: '700' }}>{t('service.deleteService')}</Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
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
