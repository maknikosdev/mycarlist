import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Application from 'expo-application';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermission() {
  const { status: existing } = await Notifications.getPermissionsAsync();
  let final = existing;
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    final = status;
  }
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Υπενθυμίσεις MyCarList',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  return final === 'granted';
}

// Ανοίγει απευθείας την ειδική οθόνη ρυθμίσεων του Android όπου ο χρήστης
// ενεργοποιεί τα "Ακριβή Alarms" (SCHEDULE_EXACT_ALARM) για την εφαρμογή.
// Αυτή η άδεια είναι απαραίτητη από Android 13+ ώστε οι προγραμματισμένες
// ειδοποιήσεις (υπενθυμίσεις, ΚΤΕΟ/ασφάλεια/κάρτα καυσαερίων) να έρχονται
// πράγματι στην ώρα τους — δεν υπάρχει αυτόματο pop-up γι' αυτήν, ο χρήστης
// πρέπει να την ενεργοποιήσει χειροκίνητα μία φορά.
export async function openExactAlarmSettings() {
  if (Platform.OS !== 'android') return;
  try {
    await IntentLauncher.startActivityAsync(
      IntentLauncher.ActivityAction.REQUEST_SCHEDULE_EXACT_ALARM,
      { data: 'package:' + Application.applicationId }
    );
  } catch (e) {
    // Σε παλιότερα Android (πριν το 12) αυτή η οθόνη δεν υπάρχει καν —
    // δεν χρειάζεται καν η άδεια εκεί, οπότε αγνοούμε σιωπηλά.
  }
}

function computeTriggerDate(reminder) {
  if (!reminder.targetDate) return null;
  const target = new Date(reminder.targetDate);
  const trigger = new Date(target.getTime() - Number(reminder.leadTimeDays || 7) * 86400000);
  trigger.setHours(9, 0, 0, 0);
  return trigger;
}

export async function cancelReminderNotification(id) {
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch (e) {
    // δεν υπήρχε προγραμματισμένη ειδοποίηση — αγνόησέ το
  }
}

// Προγραμματίζει (ή ξαναπρογραμματίζει) μία ειδοποίηση για μία υπενθύμιση.
// Αν η ημερομηνία ειδοποίησης έχει ήδη περάσει, δεν προγραμματίζεται τίποτα.
export async function scheduleReminderNotification(reminder) {
  await cancelReminderNotification(reminder.id);
  const trigger = computeTriggerDate(reminder);
  if (!trigger || trigger.getTime() <= Date.now()) return;

  const isCheck = reminder.reminderType === 'check';
  const title = isCheck ? '🔧 Χρειάζεται έλεγχος' : '⏰ Πλησιάζει λήξη';
  const targetLabel = new Date(reminder.targetDate).toLocaleDateString('el-GR');
  const body = isCheck
    ? `${reminder.title} — προγραμματισμένος έλεγχος στις ${targetLabel}`
    : `${reminder.title} λήγει στις ${targetLabel}`;

  try {
    await Notifications.scheduleNotificationAsync({
      identifier: reminder.id,
      content: { title, body, channelId: 'reminders' },
      trigger,
    });
  } catch (e) {
    // αν αποτύχει (π.χ. χωρίς άδεια), δεν κάνουμε crash — η υπενθύμιση παραμένει
    // ορατή μέσα στην εφαρμογή έστω κι αν δεν έρθει push ειδοποίηση
  }
}

// Ξαναπρογραμματίζει όλες τις ενεργές υπενθυμίσεις — καλείται στο άνοιγμα της
// εφαρμογής ώστε να μη χαθούν προγραμματισμένες ειδοποιήσεις (π.χ. μετά από
// επανεγκατάσταση ή restore).
export async function rescheduleAllReminders(reminders) {
  const granted = await ensureNotificationPermission();
  if (!granted) return;
  for (const r of reminders) {
    if (!r.deleted) await scheduleReminderNotification(r);
  }
}

// ---------------------------------------------------------------------------
// Ειδοποιήσεις λήξης για ΚΤΕΟ / Κάρτα καυσαερίων / Ασφάλεια.
//
// Κάθε τέτοια καταχώρηση έχει ένα πεδίο notifyMode:
//   'auto'   → 3 αυτόματες ειδοποιήσεις: 14, 7 και 1 ημέρα πριν τη λήξη
//   'custom' → μία ειδοποίηση, στον χρόνο που επιλέγει ο χρήστης (notifyLeadDays)
//   'none'   → καμία ειδοποίηση
// ---------------------------------------------------------------------------

const AUTO_EXPIRY_OFFSETS = [14, 7, 1];

function expiryIdentifiers(id) {
  return [`${id}-exp14`, `${id}-exp7`, `${id}-exp1`, `${id}-expcustom`];
}

export async function cancelExpiryNotifications(id) {
  for (const identifier of expiryIdentifiers(id)) {
    await cancelReminderNotification(identifier);
  }
}

async function scheduleExpiryAt(identifier, expiryDate, leadDays, kindLabel) {
  const target = new Date(expiryDate);
  const trigger = new Date(target.getTime() - Number(leadDays) * 86400000);
  trigger.setHours(9, 0, 0, 0);
  if (trigger.getTime() <= Date.now()) return;
  const targetLabel = target.toLocaleDateString('el-GR');
  try {
    await Notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: '⏰ Πλησιάζει λήξη',
        body: `${kindLabel} λήγει στις ${targetLabel}`,
        channelId: 'reminders',
      },
      trigger,
    });
  } catch (e) {
    // αν αποτύχει, η προθεσμία παραμένει έστω ορατή μέσα στην εφαρμογή
  }
}

// entity: { id, expiryDate, kindLabel, notifyMode, notifyLeadDays }
// kindLabel π.χ. "ΚΤΕΟ", "Κάρτα καυσαερίων", "Ασφάλεια"
export async function scheduleExpiryNotifications(entity) {
  await cancelExpiryNotifications(entity.id);
  if (!entity.expiryDate || entity.notifyMode === 'none') return;

  if (entity.notifyMode === 'custom') {
    await scheduleExpiryAt(
      `${entity.id}-expcustom`,
      entity.expiryDate,
      entity.notifyLeadDays || 7,
      entity.kindLabel
    );
    return;
  }

  // 'auto' (προεπιλογή) — 14 / 7 / 1 ημέρες πριν
  for (const days of AUTO_EXPIRY_OFFSETS) {
    await scheduleExpiryAt(`${entity.id}-exp${days}`, entity.expiryDate, days, entity.kindLabel);
  }
}

// Ξαναπρογραμματίζει τις ειδοποιήσεις λήξης για μια λίστα από ΚΤΕΟ / κάρτες
// καυσαερίων / ασφάλειες μαζί — καλείται στο άνοιγμα της εφαρμογής.
export async function rescheduleAllExpiryNotifications(entities) {
  const granted = await ensureNotificationPermission();
  if (!granted) return;
  for (const e of entities) {
    if (!e.deleted) await scheduleExpiryNotifications(e);
  }
}
