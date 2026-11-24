import React, { useState } from 'react';
import {
  ScrollView, StyleSheet, View, Text, TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton } from '../components/UI';
import { toNumber } from '../utils/calculations';

// Έτοιμες προτάσεις (όνομα → διάστημα km). Ο χρήστης μπορεί να τις αλλάξει.
const PRESETS_CAR = [
  { key: 'oil', km: 10000 },
  { key: 'airFilter', km: 20000 },
  { key: 'brakePads', km: 40000 },
  { key: 'sparkPlugs', km: 30000 },
  { key: 'timingBelt', km: 90000 },
];
const PRESETS_MOTO = [
  { key: 'oil', km: 5000 },
  { key: 'airFilter', km: 10000 },
  { key: 'brakePads', km: 15000 },
  { key: 'sparkPlugs', km: 10000 },
  { key: 'chain', km: 20000 },
];

export default function ServiceRuleFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { activeVehicle, serviceRules, serviceRuleCrud, mileageOf } = useVehicles();
  const ruleId = route.params?.ruleId;
  const existing = serviceRules.find((r) => r.id === ruleId);
  const current = activeVehicle ? mileageOf(activeVehicle) : null;
  const presets = activeVehicle?.type === 'moto' ? PRESETS_MOTO : PRESETS_CAR;

  const [name, setName] = useState(existing?.name || '');
  const [intervalKm, setIntervalKm] = useState(existing?.intervalKm ? String(existing.intervalKm) : '');
  const [lastKm, setLastKm] = useState(
    existing?.lastKm !== undefined && existing?.lastKm !== null
      ? String(existing.lastKm)
      : current !== null
      ? String(current)
      : ''
  );
  const [warnKm, setWarnKm] = useState(
    existing?.warnKm !== undefined && existing?.warnKm !== null ? String(existing.warnKm) : '1000'
  );

  const applyPreset = (p) => {
    setName(t(`serviceRules.presets.${p.key}`));
    setIntervalKm(String(p.km));
  };

  const save = () => {
    const interval = toNumber(intervalKm);
    if (!name.trim() || !interval || interval <= 0) {
      Alert.alert(t('serviceRules.title'), t('serviceRules.validation'));
      return;
    }
    const last = toNumber(lastKm);
    const warn = toNumber(warnKm);
    const payload = {
      name: name.trim(),
      intervalKm: interval,
      lastKm: last,
      warnKm: warn === null ? 1000 : warn,
      // Αν άλλαξαν τα στοιχεία, ξαναξεκινά ο έλεγχος ειδοποίησης
      notifiedState: 'ok',
    };
    if (existing) {
      serviceRuleCrud.update(existing.id, payload);
    } else {
      serviceRuleCrud.add(activeVehicle.id, { ...payload, lastDate: new Date().toISOString().slice(0, 10) });
    }
    navigation.goBack();
  };

  const remove = () => {
    Alert.alert(t('common.delete'), t('serviceRules.deleteConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () => {
          serviceRuleCrud.remove(existing.id);
          navigation.goBack();
        },
      },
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
            title={existing ? t('serviceRules.editTitle') : t('serviceRules.newTitle')}
            right={<IconButton icon="close" onPress={() => navigation.goBack()} />}
          />

          {!existing ? (
            <>
              <Text style={[styles.label, { color: colors.textMuted }]}>{t('serviceRules.quickPick')}</Text>
              <View style={styles.chips}>
                {presets.map((p) => (
                  <TouchableOpacity
                    key={p.key}
                    onPress={() => applyPreset(p)}
                    style={[styles.chip, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}
                  >
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '600' }}>
                      {t(`serviceRules.presets.${p.key}`)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          ) : null}

          <TextField label={t('serviceRules.name')} value={name} onChangeText={setName} placeholder={t('serviceRules.namePh')} />
          <TextField
            label={t('serviceRules.intervalKm')}
            value={intervalKm}
            onChangeText={setIntervalKm}
            keyboardType="number-pad"
            placeholder="10000"
          />
          <TextField
            label={t('serviceRules.lastKm')}
            value={lastKm}
            onChangeText={setLastKm}
            keyboardType="number-pad"
            placeholder={current !== null ? String(current) : '45230'}
          />
          <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: -6, marginBottom: 14, marginLeft: 2 }}>
            {t('serviceRules.lastKmHint')}
          </Text>
          <TextField
            label={t('serviceRules.warnKm')}
            value={warnKm}
            onChangeText={setWarnKm}
            keyboardType="number-pad"
            placeholder="1000"
          />
          <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: -6, marginBottom: 14, marginLeft: 2 }}>
            {t('serviceRules.warnKmHint')}
          </Text>

          <PrimaryButton title={existing ? t('common.save') : t('common.add')} icon="checkmark" onPress={save} />
          {existing ? (
            <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
              <Text style={{ color: colors.danger, fontWeight: '700' }}>{t('serviceRules.delete')}</Text>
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
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 100, borderWidth: 1 },
  deleteBtn: { alignItems: 'center', marginTop: 18, padding: 10 },
});
