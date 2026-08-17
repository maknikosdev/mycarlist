import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { ScreenHeader, IconButton } from '../components/UI';
import Card from '../components/Card';

const SECTIONS = [
  {
    icon: 'car-sport-outline',
    title: 'Οχήματα',
    text: 'Πρόσθεσε έως 2 οχήματα — αυτοκίνητο ή μηχανή. Κανένα πεδίο δεν είναι υποχρεωτικό, συμπλήρωσε μόνο ό,τι θέλεις.',
  },
  {
    icon: 'water-outline',
    title: 'Καύσιμα',
    text: 'Καταγράφεις κάθε ανεφοδιασμό. Τα πεδία αλλάζουν αυτόματα ανάλογα με το καύσιμο (π.χ. kWh για ηλεκτρικό, ποιότητα για βενζίνη/πετρέλαιο).',
  },
  {
    icon: 'build-outline',
    title: 'Service & Ανταλλακτικά',
    text: 'Καταγράφεις κάθε service και επιλέγεις τα ανταλλακτικά που άλλαξαν από μια λίστα που μπορείς να προσαρμόσεις πλήρως.',
  },
  {
    icon: 'ellipse-outline',
    title: 'Ελαστικά / Λάστιχα',
    text: 'Για αυτοκίνητο καταγράφεις σετ ή μεμονωμένα ελαστικά. Για μηχανή, ξεχωριστά το εμπρός και το πίσω λάστιχο.',
  },
  {
    icon: 'checkmark-done-circle-outline',
    title: 'ΚΤΕΟ, Κάρτα Καυσαερίων, Ασφάλεια',
    text: 'Καταχωρείς ημερομηνίες λήξης, και επιλέγεις πώς θέλεις να ειδοποιηθείς: αυτόματα με 3 ειδοποιήσεις (14, 7 και 1 ημέρα πριν) ή με τον δικό σου προσαρμοσμένο χρόνο — μπορείς να το αλλάξεις όποτε θέλεις επεξεργαζόμενος την καταχώρηση.',
  },
  {
    icon: 'document-text-outline',
    title: 'Έγγραφα',
    text: 'Καταχωρείς χειροκίνητα βασικά στοιχεία εγγράφων (άδεια κυκλοφορίας, ασφάλεια, ΚΤΕΟ κ.λπ.) — αριθμό, ημερομηνίες, εκδούσα αρχή — χωρίς να χρειάζεται να ανεβάσεις αρχεία ή φωτογραφίες.',
  },
  {
    icon: 'stats-chart-outline',
    title: 'Στατιστικά',
    text: 'Βλέπεις μέση κατανάλωση, συνολικό κόστος κατοχής, κόστος ανά km και γραφήματα εξόδων ανά μήνα ή έτος.',
  },
  {
    icon: 'notifications-outline',
    title: 'Κέντρο ειδοποιήσεων',
    text: 'Όλες οι υπενθυμίσεις (service, ΚΤΕΟ, ασφάλεια, ελαστικά) συγκεντρωμένες σε ένα σημείο.',
  },
  {
    icon: 'time-outline',
    title: 'Αν οι ειδοποιήσεις δεν έρχονται στην ώρα τους',
    text: 'Πήγαινε στις Ρυθμίσεις → "Ενεργοποίηση ειδοποιήσεων ακριβείας" και ενεργοποίησε το "Alarms & reminders" για το MyCarList. Χρειάζεται μόνο μία φορά, λόγω περιορισμού του Android από την έκδοση 13 και μετά.',
  },
];

export default function HelpScreen({ navigation }) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <ScreenHeader title="Πώς λειτουργεί το MyCarList;" right={<IconButton icon="close" onPress={() => navigation.goBack()} />} />
        {SECTIONS.map((s) => (
          <Card key={s.title}>
            <View style={styles.row}>
              <View style={[styles.iconWrap, { backgroundColor: colors.primary + '22' }]}>
                <Ionicons name={s.icon} size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.text }]}>{s.title}</Text>
                <Text style={[styles.text, { color: colors.textMuted }]}>{s.text}</Text>
              </View>
            </View>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  row: { flexDirection: 'row' },
  iconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  title: { fontSize: 15, fontWeight: '800', marginBottom: 4 },
  text: { fontSize: 13, lineHeight: 19 },
});
