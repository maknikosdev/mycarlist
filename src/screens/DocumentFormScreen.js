import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField, ChipSelector } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton } from '../components/UI';
import { getDocTypes } from '../data/constants';

export default function DocumentFormScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { activeVehicle, documentEntries, documentCrud } = useVehicles();
  const docId = route.params?.docId;
  const existing = documentEntries.find((d) => d.id === docId);

  const [type, setType] = useState(existing?.type || 'license');
  const [title, setTitle] = useState(existing?.title || '');
  const [number, setNumber] = useState(existing?.number || '');
  const [issuer, setIssuer] = useState(existing?.issuer || '');
  const [issueDate, setIssueDate] = useState(existing?.issueDate ? existing.issueDate.slice(0, 10) : '');
  const [expiryDate, setExpiryDate] = useState(existing?.expiryDate ? existing.expiryDate.slice(0, 10) : '');
  const [notes, setNotes] = useState(existing?.notes || '');

  const save = () => {
    const payload = { type, title: title.trim(), number, issuer, issueDate, expiryDate, notes };
    if (existing) documentCrud.update(existing.id, payload);
    else documentCrud.add(activeVehicle.id, payload);
    navigation.goBack();
  };

  const remove = () => {
    Alert.alert(t('documents.deleteDocument'), t('documents.deleteConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => { documentCrud.remove(existing.id); navigation.goBack(); } },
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
            title={existing ? t('documents.editTitle') : t('documents.newTitle')}
            subtitle={t('documents.manualEntry')}
            right={<IconButton icon="close" onPress={() => navigation.goBack()} />}
          />

          <ChipSelector label={t('documents.category')} options={getDocTypes(t)} value={type} onChange={setType} />
          <TextField label={t('documents.title_')} value={title} onChangeText={setTitle} placeholder={t('documents.titlePh')} />
          <TextField label={t('documents.number')} value={number} onChangeText={setNumber} placeholder={t('documents.numberPh')} />
          <TextField label={t('documents.issuer')} value={issuer} onChangeText={setIssuer} placeholder={t('documents.issuerPh')} />
          <TextField label={t('expiryShared.issueDate')} value={issueDate} onChangeText={setIssueDate} placeholder="YYYY-MM-DD" />
          <TextField label={t('expiryShared.expiryDate')} value={expiryDate} onChangeText={setExpiryDate} placeholder="YYYY-MM-DD" />
          <TextField label={t('common.notes')} value={notes} onChangeText={setNotes} multiline placeholder={t('common.notesPlaceholder')} />

          <PrimaryButton title={existing ? t('common.save') : t('common.add')} icon="checkmark" onPress={save} />
          {existing ? (
            <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
              <Text style={{ color: colors.danger, fontWeight: '700' }}>{t('documents.deleteDocument')}</Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  deleteBtn: { alignItems: 'center', marginTop: 18, padding: 10 },
});
