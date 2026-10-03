import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField, ChipSelector } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton, EmptyState, ListItem } from '../components/UI';
import { sortByDateDesc, expiryStatus, toNumber, renewExpiryDate } from '../utils/calculations';
import { getNotifyModeOptions, getLeadTimeOptions } from '../data/constants';
import { scheduleExpiryNotifications, cancelExpiryNotifications } from '../utils/notifications';

export function InsuranceListScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
  const { activeVehicle, byVehicle, insuranceEntries } = useVehicles();
  const list = useMemo(() => sortByDateDesc(byVehicle(insuranceEntries), 'end'), [insuranceEntries, activeVehicle]);

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}><EmptyState icon="shield-checkmark-outline" title={t('common.addFirstVehicle')} /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader title={t('insurance.title')} right={<IconButton icon="add-circle" size={30} onPress={() => navigation.navigate('InsuranceForm')} />} />
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={<EmptyState icon="shield-checkmark-outline" title={t('insurance.emptyTitle')} />}
          renderItem={({ item, index }) => (
            <ListItem
              icon="shield-checkmark-outline"
              iconColor={
                item.end
                  ? { ok: colors.success, soon: colors.warning, urgent: colors.danger, expired: colors.danger, none: colors.primary }[expiryStatus(item.end)]
                  : colors.primary
              }
              title={item.company || t('insurance.company')}
              subtitle={[
                item.end ? `${t('expiryShared.expiryLabel')}: ${new Date(item.end).toLocaleDateString(dateLocale)}` : null,
                item.cost ? `${Number(item.cost).toFixed(2)} €` : null,
              ].filter(Boolean).join(' • ')}
              onPress={() => navigation.navigate('InsuranceForm', { entryId: item.id })}
              right={
                index === 0 ? (
                  <TouchableOpacity
                    onPress={() => navigation.navigate('InsuranceForm', { renewFromId: item.id })}
                    style={[styles.renewPill, { backgroundColor: colors.primary + '22' }]}
                  >
                    <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>{t('common.renew')}</Text>
                  </TouchableOpacity>
                ) : null
              }
            />
          )}
        />
      </View>
    </SafeAreaView>
  );
}

export function InsuranceFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { activeVehicle, insuranceEntries, insuranceCrud } = useVehicles();
  const entryId = route.params?.entryId;
  const renewFromId = route.params?.renewFromId;
  const existing = insuranceEntries.find((e) => e.id === entryId);
  // Ανανέωση: νέα καταχώρηση, με προσυμπληρωμένη εταιρεία/αριθμό συμβολαίου,
  // ημερομηνία έναρξης σήμερα, και προτεινόμενη λήξη με βάση την ίδια
  // διάρκεια με το προηγούμενο συμβόλαιο.
  const renewSource = !existing && renewFromId ? insuranceEntries.find((e) => e.id === renewFromId) : null;
  const source = existing || renewSource;
  const leadTimeOptions = getLeadTimeOptions(t);
  const todayStr = new Date().toISOString().slice(0, 10);

  const initialLeadKey = source?.notifyLeadDays
    ? leadTimeOptions.some((o) => o.key === String(source.notifyLeadDays))
      ? String(source.notifyLeadDays)
      : 'custom'
    : '7';

  const [company, setCompany] = useState(source?.company || '');
  const [contract, setContract] = useState(existing?.contract || '');
  const [start, setStart] = useState(
    renewSource ? todayStr : existing?.start ? existing.start.slice(0, 10) : ''
  );
  const [end, setEnd] = useState(
    renewSource
      ? renewExpiryDate(renewSource.start, renewSource.end, todayStr)
      : existing?.end ? existing.end.slice(0, 10) : ''
  );
  const [cost, setCost] = useState(existing?.cost ? String(existing.cost) : '');
  const [notifyMode, setNotifyMode] = useState(source?.notifyMode || 'auto');
  const [leadTimeKey, setLeadTimeKey] = useState(initialLeadKey);
  const [customDays, setCustomDays] = useState(
    source && initialLeadKey === 'custom' ? String(source.notifyLeadDays) : ''
  );

  const save = () => {
    const notifyLeadDays =
      notifyMode === 'custom' ? (leadTimeKey === 'custom' ? toNumber(customDays) || 7 : Number(leadTimeKey)) : null;
    const payload = { company, contract, start, end, cost: cost ? toNumber(cost) : null, notifyMode, notifyLeadDays };

    let id;
    if (existing) {
      id = existing.id;
      insuranceCrud.update(existing.id, payload);
    } else {
      id = insuranceCrud.add(activeVehicle.id, payload);
    }

    scheduleExpiryNotifications({ id, expiryDate: end, kindLabel: t('insurance.title'), notifyMode, notifyLeadDays });
    navigation.goBack();
  };

  const remove = () => {
    cancelExpiryNotifications(existing.id);
    insuranceCrud.remove(existing.id);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView contentContainerStyle={styles.formContainer} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            title={existing ? t('insurance.editTitle') : renewSource ? t('insurance.renewTitle') : t('insurance.newTitle')}
            right={<IconButton icon="close" onPress={() => navigation.goBack()} />}
          />
          {renewSource ? (
            <View style={[styles.renewHintBox, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={{ color: colors.textMuted, fontSize: 13 }}>{t('expiryShared.renewHint')}</Text>
            </View>
          ) : null}
          <TextField label={t('insurance.company')} value={company} onChangeText={setCompany} placeholder={t('insurance.companyPh')} />
          <TextField label={t('insurance.contractNumber')} value={contract} onChangeText={setContract} placeholder={t('insurance.contractNumberPh')} />
          <TextField label={t('insurance.start')} value={start} onChangeText={setStart} placeholder="YYYY-MM-DD" />
          <TextField label={t('insurance.end')} value={end} onChangeText={setEnd} placeholder="YYYY-MM-DD" />
          <TextField label={t('common.cost')} value={cost} onChangeText={setCost} keyboardType="decimal-pad" placeholder="0.00" />

          <ChipSelector label={t('expiryShared.notifyMode')} options={getNotifyModeOptions(t)} value={notifyMode} onChange={setNotifyMode} />
          {notifyMode === 'custom' ? (
            <>
              <ChipSelector label={t('expiryShared.notifyBefore')} options={leadTimeOptions} value={leadTimeKey} onChange={setLeadTimeKey} />
              {leadTimeKey === 'custom' ? (
                <TextField label={t('expiryShared.daysBefore')} value={customDays} onChangeText={setCustomDays} keyboardType="number-pad" placeholder={t('expiryShared.daysBeforePh')} />
              ) : null}
            </>
          ) : null}

          <PrimaryButton title={existing ? t('common.save') : t('common.add')} icon="checkmark" onPress={save} />
          {existing ? (
            <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
              <Text style={{ color: colors.danger, fontWeight: '700' }}>{t('insurance.deleteContract')}</Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 20 },
  formContainer: { padding: 20, paddingBottom: 60 },
  deleteBtn: { alignItems: 'center', marginTop: 18, padding: 10 },
  renewPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  renewHintBox: { padding: 14, borderRadius: 14, marginBottom: 16 },
});
