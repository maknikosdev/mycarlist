import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useVehicles } from '../context/VehicleContext';
import { TextField, ChipSelector } from '../components/FormField';
import { PrimaryButton, ScreenHeader, IconButton } from '../components/UI';
import { DOC_TYPES } from '../data/constants';

export default function DocumentFormScreen({ navigation, route }) {
  const { colors } = useTheme();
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
    Alert.alert('Διαγραφή εγγράφου', 'Διαγραφή αυτής της καταχώρησης;', [
      { text: 'Άκυρο', style: 'cancel' },
      { text: 'Διαγραφή', style: 'destructive', onPress: () => { documentCrud.remove(existing.id); navigation.goBack(); } },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <ScreenHeader
          title={existing ? 'Επεξεργασία εγγράφου' : 'Νέο έγγραφο'}
          subtitle="Χειροκίνητη καταχώρηση — χωρίς αρχεία/φωτογραφίες"
          right={<IconButton icon="close" onPress={() => navigation.goBack()} />}
        />

        <ChipSelector label="Κατηγορία" options={DOC_TYPES} value={type} onChange={setType} />
        <TextField label="Τίτλος" value={title} onChangeText={setTitle} placeholder="π.χ. Άδεια κυκλοφορίας" />
        <TextField label="Αριθμός / Κωδικός" value={number} onChangeText={setNumber} placeholder="π.χ. αριθμός συμβολαίου, αριθμός άδειας..." />
        <TextField label="Εκδούσα αρχή / Πάροχος" value={issuer} onChangeText={setIssuer} placeholder="π.χ. Υπηρεσία Μεταφορών, ασφαλιστική εταιρεία..." />
        <TextField label="Ημερομηνία έκδοσης" value={issueDate} onChangeText={setIssueDate} placeholder="YYYY-MM-DD" />
        <TextField label="Ημερομηνία λήξης" value={expiryDate} onChangeText={setExpiryDate} placeholder="YYYY-MM-DD" />
        <TextField label="Σημειώσεις" value={notes} onChangeText={setNotes} multiline placeholder="Προαιρετικά..." />

        <PrimaryButton title={existing ? 'Αποθήκευση' : 'Προσθήκη'} icon="checkmark" onPress={save} />
        {existing ? (
          <TouchableOpacity onPress={remove} style={styles.deleteBtn}>
            <Text style={{ color: colors.danger, fontWeight: '700' }}>Διαγραφή εγγράφου</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  deleteBtn: { alignItems: 'center', marginTop: 18, padding: 10 },
});
