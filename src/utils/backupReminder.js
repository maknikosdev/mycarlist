import AsyncStorage from '@react-native-async-storage/async-storage';
import { translate } from '../i18n/translations';
import { scheduleOneShot, cancelReminderNotification } from './notifications';

// Υπενθύμιση για αντίγραφο ασφαλείας. Ρυθμίσεις: @mycarlist/backup_reminder
//   { intervalDays: 0 | 30 | 90, lastBackupAt: ISO | null, startedAt: ISO }
// intervalDays 0 = απενεργοποιημένη. Προεπιλογή: 90 ημέρες.
// Αποθηκεύονται ΜΟΝΟ τοπικά και δεν μπαίνουν μέσα στο αρχείο backup.

const KEY = '@mycarlist/backup_reminder';
const LANG_KEY = '@mycarlist/language';
const NOTIFICATION_ID = 'backup-reminder';
const DEFAULT_INTERVAL_DAYS = 90;
const DAY_MS = 86400000;

const listeners = new Set();
export function subscribeBackup(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function emit(settings) {
  listeners.forEach((cb) => {
    try { cb(settings); } catch (e) {}
  });
}

async function save(settings) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(settings));
  } catch (e) {}
}

export async function getBackupSettings() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      return {
        intervalDays: s.intervalDays ?? DEFAULT_INTERVAL_DAYS,
        lastBackupAt: s.lastBackupAt || null,
        startedAt: s.startedAt || new Date().toISOString(),
      };
    }
  } catch (e) {}
  const fresh = { intervalDays: DEFAULT_INTERVAL_DAYS, lastBackupAt: null, startedAt: new Date().toISOString() };
  await save(fresh);
  return fresh;
}

async function currentLanguage() {
  try {
    const l = await AsyncStorage.getItem(LANG_KEY);
    return l === 'en' ? 'en' : 'el';
  } catch (e) {
    return 'el';
  }
}

function at10(date) {
  const d = new Date(date);
  d.setHours(10, 0, 0, 0);
  return d;
}

// Προγραμματίζει (ή ακυρώνει) την ειδοποίηση.
// Αν η προθεσμία έχει περάσει, υπενθυμίζει αύριο στις 10:00 (το πολύ μία φορά ανά άνοιγμα της εφαρμογής).
export async function scheduleBackupReminder() {
  const s = await getBackupSettings();
  await cancelReminderNotification(NOTIFICATION_ID);
  if (!s.intervalDays) return;

  const base = new Date(s.lastBackupAt || s.startedAt);
  const due = at10(new Date(base.getTime() + s.intervalDays * DAY_MS));
  const now = new Date();
  const target = due > now ? due : at10(new Date(now.getTime() + DAY_MS));

  const lang = await currentLanguage();
  const days = Math.max(1, Math.round((now - base) / DAY_MS));
  const title = translate(lang, 'backup.notifyTitle');
  const body = s.lastBackupAt
    ? translate(lang, 'backup.notifyBody', { n: days })
    : translate(lang, 'backup.notifyBodyNever');
  await scheduleOneShot(NOTIFICATION_ID, target, { title, body });
}

export async function setBackupInterval(days) {
  const s = await getBackupSettings();
  const next = { ...s, intervalDays: days };
  await save(next);
  emit(next);
  await scheduleBackupReminder();
}

// Καλείται όταν δημιουργείται αρχείο backup.
export async function markBackupDone() {
  const s = await getBackupSettings();
  const next = { ...s, lastBackupAt: new Date().toISOString() };
  await save(next);
  emit(next);
  await scheduleBackupReminder();
}
