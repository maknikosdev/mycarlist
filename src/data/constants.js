export const VEHICLE_TYPES = [
  { key: 'car', label: 'Αυτοκίνητο', icon: 'car-sport' },
  { key: 'moto', label: 'Μηχανή', icon: 'bicycle' },
];

export const FUEL_TYPES = [
  { key: 'petrol', label: 'Βενζίνη' },
  { key: 'diesel', label: 'Diesel' },
  { key: 'lpg', label: 'LPG' },
  { key: 'cng', label: 'CNG' },
  { key: 'electric', label: 'Ηλεκτρικό' },
];

export const PETROL_QUALITIES = ['95', '98', '100'];
export const DIESEL_QUALITIES = ['Απλό', 'Premium'];

// Θέσεις ελαστικών ανά τύπο οχήματος
export const CAR_TIRE_POSITIONS = [
  { key: 'set', label: 'Σετ (4 ελαστικά)' },
  { key: 'front', label: 'Εμπρός' },
  { key: 'rear', label: 'Πίσω' },
];

export const MOTO_TIRE_POSITIONS = [
  { key: 'front', label: 'Εμπρός λάστιχο' },
  { key: 'rear', label: 'Πίσω λάστιχο' },
];

export const REMINDER_OFFSETS = {
  kteo: [14, 7, 0],
  emissions: [14, 7, 0],
  insurance: [14, 7, 0],
  tires: { months: 2, km: 2000 },
};

export const UNIT_SYSTEMS = [
  { key: 'metric', label: 'Χιλιόμετρα / Λίτρα (km, L)' },
  { key: 'imperial', label: 'Μίλια / Γαλόνια (mi, gal)' },
];

export const REMINDER_TYPES = [
  { key: 'expiry', label: 'Λήξη' },
  { key: 'check', label: 'Έλεγχος' },
];

export const LEAD_TIME_OPTIONS = [
  { key: '7', label: '1 εβδομάδα' },
  { key: '14', label: '2 εβδομάδες' },
  { key: '30', label: '1 μήνας' },
  { key: 'custom', label: 'Προσαρμοσμένο' },
];

export const DOC_TYPES = [
  { key: 'license', label: 'Άδεια κυκλοφορίας' },
  { key: 'insurance', label: 'Ασφάλεια' },
  { key: 'kteo', label: 'ΚΤΕΟ' },
  { key: 'emissions', label: 'Κάρτα καυσαερίων' },
  { key: 'tax', label: 'Τέλη κυκλοφορίας' },
  { key: 'other', label: 'Άλλο' },
];

// Πώς θέλει ο χρήστης να ειδοποιείται για τη λήξη ΚΤΕΟ/κάρτας καυσαερίων/ασφάλειας
export const NOTIFY_MODE_OPTIONS = [
  { key: 'auto', label: 'Αυτόματα (14, 7, 1 ημέρα πριν)' },
  { key: 'custom', label: 'Προσαρμοσμένο' },
  { key: 'none', label: 'Χωρίς ειδοποίηση' },
];
