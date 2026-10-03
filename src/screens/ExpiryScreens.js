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

function useKindConfig(kind, t) {
  const ctx = useVehicles();
  if (kind === 'emissions') {
    return { entries: ctx.emissionsEntries, crud: ctx.emissionsCrud, title: t('emissions.title'), icon: 'cloud-outline' };
  }
  return { entries: ctx.kteoEntries, crud: ctx.kteoCrud, title: t('kteo.title'), icon: 'checkmark-done-circle-outline' };
}

export function ExpiryListScreen({ navigation, route }) {
  const kind = route.params?.kind || 'kteo';
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const dateLocale = language === 'en' ? 'en-GB' : 'el-GR';
  const { activeVehicle, byVehicle } = useVehicles();
  const { entries, title, icon } = useKindConfig(kind, t);
  const list = useMemo(() => sortByDateDesc(byVehicle(entries), 'expiry'), [entries, activeVehicle]);
  const emptyTitle = kind === 'emissions' ? t('emissions.emptyTitle') : t('kteo.emptyTitle');

  if (!activeVehicle) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.container}><EmptyState icon={icon} title={t('common.addFirstVehicle')} /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <ScreenHeader
          title={title}
          right={<IconButton icon="add-circle" size={30} onPress={() => navigation.navigate('ExpiryForm', { kind })} />}
        />
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={<EmptyState icon={icon} title={emptyTitle} />}
          renderItem={({ item, index }) => (
            <ListItem
              icon={icon}
              iconColor={
                item.expiry
                  ? { ok: colors.success, soon: colors.warning, urgent: colors.danger, expired: colors.danger, none: colors.primary }[expiryStatus(item.expiry)]
                  : colors.primary
              }
              title={item.expiry ? `${t('expiryShared.expiryLabel')}: ${new Date(item.expiry).toLocaleDateString(dateLocale)}` : t('expiryShared.noExpiryDate')}
              subtitle={[
                item.date ? `${t('expiryShared.issueLabel')}: ${new Date(item.date).toLocaleDateString(dateLocale)}` : null,
                item.cost ? `${Number(item.cost).toFixed(2)} €` : null,
              ].filter(Boolean).join(' • ')}
              onPress={() => navigation.navigate('ExpiryForm', { kind, entryId: item.id })}
              right={
                index === 0 ? (
                  <TouchableOpacity
                    onPress={() => navigation.navigate('ExpiryForm', { kind, renewFromId: item.id })}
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

export function ExpiryFormScreen({ navigation, route }) {
  const kind = route.params?.kind || 'kteo';
  const entryId = route.params?.entryId;
  const renewFromId = route.params?.renewFromId;
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { activeVehicle } = useVehicles();
  const { entries, crud, title } = useKindConfig(kind, t);
  const existing = entries.find((e) => e.id === entryId);
  // Ανανέωση: ξεκινάμε ΝΕΑ καταχώρηση, αλλά προσυμπληρώνουμε ημερομηνία
  // έκδοσης (σήμερα), προτεινόμενη λήξη (ίδια διάρκεια με την προηγούμενη),
  // και τις ρυθμίσεις ειδοποίησης από την καταχώρηση-πηγή.
  const renewSource = !existing && renewFromId ? entries.find((e) => e.id === renewFromId) : null;
  const source = existing || renewSource;
  const leadTimeOptions = getLeadTimeOptions(t);
  const todayStr = new Date().toISOString().slice(0, 10);

  const initialLeadKey = source?.notifyLeadDays
    ? leadTimeOptions.some((o) => o.key === String(source.notifyLeadDays))
      ? String(source.notifyLeadDays)
      : 'custom'
    : '7';

  const [date, setDate] = useState(
    renewSource ? todayStr : existing?.date ? existing.date.slice(0, 10) : ''
  );
  const [expiry, setExpiry] = useState(
    renewSource
      ? renewExpiryDate(renewSource.date, renewSource.expiry, todayStr)
      : existing?.expiry ? existing.expiry.slice(0, 10) : ''
  );
  const [cost, setCost] = useState(existing?.cost ? String(existing.cost) : '');
  const [notes, setNotes] = useState(existing?.notes || '');
  const [notifyMode, setNotifyMode] = useState(source?.notifyMode || 'auto');
  const [leadTimeKey, setLeadTimeKey] = useState(initialLeadKey);
  const [customDays, setCustomDays] = useState(
    source && initialLeadKey === 'custom' ? String(source.notifyLeadDays) : ''
  );

  const save = () => {
    const notifyLeadDays =
      notifyMode === 'custom' ? (leadTimeKey === 'custom' ? toNumber(customDays) || 7 : Number(leadTimeKey)) : null;
    const payload = { date, expiry, cost: cost ? toNumber(cost) : null, notes, notifyMode, notifyLeadDays };

    let id;
    if (existing) {
      id = existing.id;
      crud.update(existing.id, payload);
    } else {
      id = crud.add(activeVehicle.id, payload);
    }

    scheduleExpiryNotifications({ id, expiryDate: expiry, kindLabel: title, notifyMode, notifyLeadDays });
    navigation.goBack();
  };

  const remove = () => {
    cancelExpiryNotifications(existing.id);
    crud.remove(existing.id);
    navigation.goBack();
  };

  const newTitle = kind === 'emissions' ? t('emissions.newTitle') : t('kteo.newTitle');
  const editTitle = kind === 'emissions' ? t('emissions.editTitle') : t('kteo.editTitle');
  const renewTitle = kind === 'emissions' ? t('emissions.renewTitle') : t('kteo.renewTitle');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView contentContainerStyle={styles.formContainer} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            title={existing ? editTitle : renewSource ? renewTitle : newTitle}
            right={<IconButton icon="close" onPress={() => navigation.goBack()} />}
          />
          {renewSource ? (
            <View style={[styles.renewHintBox, { backgroundColor: colors.surfaceVariant }]}>
              <Text style={{ color: colors.textMuted, fontSize: 13 }}>{t('expiryShared.renewHint')}</Text>
            </View>
          ) : null}
          <TextField label={t('expiryShared.issueDate')} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
          <TextField label={t('expiryShared.expiryDate')} value={expiry} onChangeText={setExpiry} placeholder="YYYY-MM-DD" />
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

          <TextField label={t('common.notes')} value={notes} onChangeText={setNotes} multiline placeholder={t('common.notesPlaceholder')} />
          <PrimaryButton title={existing ? t('common.save') : t('common.add')} icon="checkmark" onPress={save} />
          {existing ? (
            <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
              <Text style={{ color: colors.danger, fontWeight: '700' }}>{t('expiryShared.deleteEntry')}</Text>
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
