// Όλες οι συναρτήσεις επιστρέφουν null όταν δεν υπάρχουν αρκετά δεδομένα,
// ώστε η εφαρμογή να μη ζορίζει τον χρήστη με υποχρεωτικά πεδία.

// Μετατρέπει είσοδο χρήστη σε αριθμό, δεχόμενη τόσο τελεία όσο και κόμμα ως
// δεκαδικό διαχωριστικό (στο ελληνικό πληκτρολόγιο decimal-pad, το πλήκτρο
// δείχνει "," — χωρίς αυτή τη μετατροπή, Number("1,65") επιστρέφει NaN, που
// στο JSON.stringify γίνεται σιωπηλά null και "χάνεται" η τιμή στο επόμενο άνοιγμα).
export function toNumber(value) {
  if (value === null || value === undefined) return null;
  const str = String(value).trim();
  if (str === '') return null;
  const normalized = str.replace(',', '.');
  const n = Number(normalized);
  return isNaN(n) ? null : n;
}

export function sortByDateAsc(entries, dateField = 'date') {
  return [...entries].sort((a, b) => new Date(a[dateField]) - new Date(b[dateField]));
}

export function sortByDateDesc(entries, dateField = 'date') {
  return [...entries].sort((a, b) => new Date(b[dateField]) - new Date(a[dateField]));
}

// Μέση κατανάλωση (L/100km) με βάση διαδοχικά fuel-up "γεμάτα ρεζερβουάρ" -
// απλοποιημένη προσέγγιση: σύνολο λίτρων / σύνολο km διαδρομής.
// Μέση κατανάλωση (L/100km) βάσει "συνολικά λίτρα που αγοράστηκαν / συνολικά
// km που διανύθηκαν" σε όλη την καταγεγραμμένη περίοδο. Δεν χρειάζεται να
// υποθέσουμε ότι κάθε ανεφοδιασμός ήταν πλήρες γέμισμα ρεζερβουάρ (σε
// αντίθεση με τη «fill-to-full» μέθοδο) — απλά αθροίζει ό,τι καύσιμο
// αγοράστηκε στο διάστημα και το συγκρίνει με τα km που διανύθηκαν. Αυτό
// συγκλίνει σε ρεαλιστική τιμή όσο πιο πολλά δεδομένα υπάρχουν, ανεξάρτητα
// από το αν κάθε γέμισμα ήταν ολόκληρο ή μερικό.
export function averageConsumption(fuelEntries) {
  const valid = fuelEntries.filter((e) => e.mileage && (e.liters || e.totalLiters));
  const sorted = sortByDateAsc(valid, 'date');
  if (sorted.length < 2) return null;
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const kmDriven = Number(last.mileage) - Number(first.mileage);
  const totalLiters = sorted.reduce((sum, e) => sum + Number(e.liters || e.totalLiters || 0), 0);
  if (kmDriven <= 0 || totalLiters <= 0) return null;
  return (totalLiters / kmDriven) * 100;
}

export function costPerKm(fuelEntries) {
  const valid = fuelEntries.filter((e) => e.mileage && e.totalCost);
  const sorted = sortByDateAsc(valid, 'date');
  if (sorted.length < 2) return null;
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const kmDriven = Number(last.mileage) - Number(first.mileage);
  const totalCost = sorted
    .slice(1)
    .reduce((sum, e) => sum + Number(e.totalCost || 0), 0);
  if (kmDriven <= 0) return null;
  return totalCost / kmDriven;
}

export function averageFuelPrice(fuelEntries) {
  const valid = fuelEntries.filter((e) => e.pricePerLiter || e.pricePerKwh);
  if (valid.length === 0) return null;
  const sum = valid.reduce(
    (acc, e) => acc + Number(e.pricePerLiter || e.pricePerKwh || 0),
    0
  );
  return sum / valid.length;
}

export function sumField(entries, field) {
  return entries.reduce((sum, e) => sum + Number(e[field] || 0), 0);
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - now) / (1000 * 60 * 60 * 24));
}

export function expiryStatus(dateStr) {
  const d = daysUntil(dateStr);
  if (d === null) return 'none';
  if (d < 0) return 'expired';
  if (d <= 7) return 'urgent';
  if (d <= 14) return 'soon';
  return 'ok';
}

// Όταν ο χρήστης "ανανεώνει" μια καταχώρηση (π.χ. νέο ΚΤΕΟ, νέα ασφάλεια),
// προτείνουμε αυτόματα ημερομηνία λήξης διατηρώντας την ίδια διάρκεια με
// την προηγούμενη καταχώρηση (π.χ. αν το προηγούμενο ΚΤΕΟ ίσχυε 2 χρόνια,
// προτείνουμε λήξη 2 χρόνια από τη νέα ημερομηνία έκδοσης). Ο χρήστης
// μπορεί πάντα να το αλλάξει χειροκίνητα στη φόρμα.
export function renewExpiryDate(oldStart, oldEnd, newStart) {
  if (!oldStart || !oldEnd || !newStart) return '';
  const start = new Date(oldStart);
  const end = new Date(oldEnd);
  const next = new Date(newStart);
  const diffMs = end.getTime() - start.getTime();
  if (isNaN(diffMs) || diffMs <= 0) return '';
  const result = new Date(next.getTime() + diffMs);
  return result.toISOString().slice(0, 10);
}

export function latestMileage(vehicle, fuelEntries, serviceEntries) {
  const all = [
    vehicle?.mileage ? Number(vehicle.mileage) : null,
    ...fuelEntries.map((e) => (e.mileage ? Number(e.mileage) : null)),
    ...serviceEntries.map((e) => (e.mileage ? Number(e.mileage) : null)),
  ].filter((v) => v !== null && !isNaN(v));
  if (all.length === 0) return null;
  return Math.max(...all);
}

export function kmSinceLast(currentMileage, lastMileage) {
  if (currentMileage === null || lastMileage === null || lastMileage === undefined)
    return null;
  return currentMileage - Number(lastMileage);
}

export function monthKey(dateStr) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function groupSumByMonth(entries, valueField, dateField = 'date') {
  const map = {};
  entries.forEach((e) => {
    if (!e[dateField]) return;
    const key = monthKey(e[dateField]);
    map[key] = (map[key] || 0) + Number(e[valueField] || 0);
  });
  return map;
}

export function groupSumByYear(entries, valueField, dateField = 'date') {
  const map = {};
  entries.forEach((e) => {
    if (!e[dateField]) return;
    const key = String(new Date(e[dateField]).getFullYear());
    map[key] = (map[key] || 0) + Number(e[valueField] || 0);
  });
  return map;
}

// ---------------------------------------------------------------------------
// Αναζήτηση & φίλτρα (λίστες Καυσίμων / Service)
// ---------------------------------------------------------------------------

// Κανονικοποίηση κειμένου: πεζά, χωρίς τόνους (Greek + Latin), τελικό ς → σ,
// ώστε η αναζήτηση "σελ" να βρίσκει "Σέλ" και "shell" να βρίσκει "Shell".
export function normalizeText(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ς/g, 'σ');
}

// true όταν ΟΛΕΣ οι λέξεις της αναζήτησης υπάρχουν σε κάποιο από τα πεδία
// (ή στα extra κείμενα, π.χ. μορφοποιημένη ημερομηνία / ονόματα ανταλλακτικών).
export function matchesQuery(entry, query, fields = [], extra = []) {
  const q = normalizeText(query).trim();
  if (!q) return true;
  const haystack = normalizeText(
    [...fields.map((f) => entry[f]), ...extra].filter((x) => x !== null && x !== undefined).join(' ')
  );
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

// periodKey: 'all' | 'month' (τρέχων μήνας) | '3m' (τελευταίοι 3 μήνες) | 'year' (τρέχον έτος)
export function inPeriod(dateStr, periodKey) {
  if (!periodKey || periodKey === 'all') return true;
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return false;
  const now = new Date();
  if (periodKey === 'month') {
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }
  if (periodKey === 'year') {
    return d.getFullYear() === now.getFullYear();
  }
  if (periodKey === '3m') {
    const from = new Date(now);
    from.setMonth(from.getMonth() - 3);
    from.setHours(0, 0, 0, 0);
    return d >= from && d <= now;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Service βάσει χιλιομέτρων (επαναλαμβανόμενοι κανόνες, ανεξάρτητοι από ημερομηνία)
//
// rule: { id, vehicleId, name, intervalKm, lastKm, lastDate, warnKm, notifiedState }
// Επιστρέφει { status, remainingKm, dueKm, progress }
//   status: 'unknown' (δεν υπάρχουν αρκετά δεδομένα) | 'ok' | 'soon' | 'overdue'
// ---------------------------------------------------------------------------
export function kmRuleStatus(rule, currentMileage) {
  const interval = Number(rule?.intervalKm);
  const last = rule?.lastKm === null || rule?.lastKm === undefined ? null : Number(rule.lastKm);
  if (!interval || interval <= 0 || last === null || isNaN(last) || currentMileage === null || currentMileage === undefined) {
    return { status: 'unknown', remainingKm: null, dueKm: last !== null && interval ? last + interval : null, progress: 0 };
  }
  const dueKm = last + interval;
  const remainingKm = dueKm - currentMileage;
  const warn = rule.warnKm === null || rule.warnKm === undefined || rule.warnKm === '' ? 1000 : Number(rule.warnKm);
  let status = 'ok';
  if (remainingKm < 0) status = 'overdue';
  else if (remainingKm <= warn) status = 'soon';
  const progress = Math.max(0, Math.min(1, (currentMileage - last) / interval));
  return { status, remainingKm, dueKm, progress };
}
