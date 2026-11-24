import * as Notifications from 'expo-notifications';
import * as IntentLauncher from 'expo-intent-launcher';
import { Platform } from 'react-native';

// Πρέπει να ταιριάζει με android.package στο app.json
const ANDROID_PACKAGE_NAME = 'com.maknikosdev.mycarlist';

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

// ---------------------------------------------------------------------------
// Σε αρκετές συσκευές Android (κυρίως Xiaomi/MIUI, Huawei, OPPO, Samsung)
// υπάρχουν επιθετικές ρυθμίσεις εξοικονόμησης μπαταρίας που "σκοτώνουν"
// προγραμματισμένες ειδοποιήσεις εφαρμογών σε background, ανεξάρτητα από το
// πόσο σωστά είναι προγραμματισμένες. Η openBatteryOptimizationSettings()
// οδηγεί τον χρήστη απευθείας στη σχετική ρύθμιση, με σειρά fallback από το
// πιο συγκεκριμένο (απευθείας αίτημα εξαίρεσης) στο πιο γενικό (σελίδα
// στοιχείων εφαρμογής), ώστε να δουλέψει σε όσο το δυνατόν περισσότερες
// συσκευές.
// ---------------------------------------------------------------------------

export async function openBatteryOptimizationSettings() {
  if (Platform.OS !== 'android') return false;
  try {
    await IntentLauncher.startActivityAsync(
      IntentLauncher.ActivityAction.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
      { data: `package:${ANDROID_PACKAGE_NAME}` }
    );
    return true;
  } catch (e) {
    try {
      await IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.IGNORE_BATTERY_OPTIMIZATION_SETTINGS
      );
      return true;
    } catch (e2) {
      try {
        await IntentLauncher.startActivityAsync(
          IntentLauncher.ActivityAction.APPLICATION_DETAILS_SETTINGS,
          { data: `package:${ANDROID_PACKAGE_NAME}` }
        );
        return true;
      } catch (e3) {
        return false;
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Σημείωση σχεδίασης: χρησιμοποιούμε trigger τύπου TIME_INTERVAL ("σε Χ
// δευτερόλεπτα από τώρα") αντί για DATE ("σε συγκεκριμένη ώρα"). Το Android
// αντιμετωπίζει τα DATE triggers ως "exact alarms", που από το Android 12+
// απαιτούν ειδική άδεια (SCHEDULE_EXACT_ALARM) που ο χρήστης πρέπει να
// ενεργοποιήσει χειροκίνητα — αλλιώς η ειδοποίηση απλά δεν έρχεται ποτέ,
// χωρίς κανένα ορατό σφάλμα. Το TIME_INTERVAL δεν χρειάζεται αυτή την άδεια
// και «δουλεύει από το κουτί» για όλους τους χρήστες — με πιθανό κόστος
// μερικών λεπτών καθυστέρηση σε ακραίες περιπτώσεις εξοικονόμησης μπαταρίας,
// κάτι αμελητέο για υπενθυμίσεις ΚΤΕΟ/ασφάλειας.
// ---------------------------------------------------------------------------

function computeTriggerDate(targetDateStr, leadDays) {
  if (!targetDateStr) return null;
  const target = new Date(targetDateStr);
  const trigger = new Date(target.getTime() - Number(leadDays || 0) * 86400000);
  trigger.setHours(9, 0, 0, 0);
  return trigger;
}

async function scheduleAt(identifier, triggerDate, content) {
  if (!triggerDate) return;
  // Χωρίς αυτό, η πρώτη ειδοποίηση που προγραμματίζεται απευθείας από μια
  // φόρμα (πριν ανοίξει ποτέ η εφαρμογή και τρέξει το μαζικό reschedule)
  // "χάνεται" σιωπηλά: είτε δεν έχει δοθεί ακόμα άδεια, είτε δεν υπάρχει
  // ακόμα το Android notification channel — και το Android απλά δεν τη
  // δείχνει ποτέ, χωρίς κανένα σφάλμα.
  const granted = await ensureNotificationPermission();
  if (!granted) return;
  let seconds = Math.round((triggerDate.getTime() - Date.now()) / 1000);
  if (seconds <= 0) {
    // Η ώρα του trigger (π.χ. 09:00) πέρασε ήδη. Αν όμως η ΗΜΕΡΑ-στόχος
    // είναι σήμερα, μην τη χάνουμε σιωπηλά (π.χ. όταν η εφαρμογή ανοίγει ή
    // ξαναπρογραμματίζει τις ειδοποιήσεις μετά τις 09:00) — στείλε την
    // ειδοποίηση σχεδόν αμέσως. Αν η ημέρα-στόχος είναι στο παρελθόν,
    // αγνόησέ την κανονικά.
    const isSameDay = triggerDate.toDateString() === new Date().toDateString();
    if (isSameDay) {
      seconds = 5;
    } else {
      return;
    }
  }
  try {
    await Notifications.scheduleNotificationAsync({
      identifier,
      content: { ...content, channelId: 'reminders' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
        repeats: false,
      },
    });
  } catch (e) {
    // αν αποτύχει, η υπενθύμιση/προθεσμία παραμένει έστω ορατή μέσα στην εφαρμογή
  }
}

export async function cancelReminderNotification(id) {
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch (e) {
    // δεν υπήρχε προγραμματισμένη ειδοποίηση — αγνόησέ το
  }
}

// Προγραμματίζει (ή ξαναπρογραμματίζει) μία ειδοποίηση για μία υπενθύμιση.
export async function scheduleReminderNotification(reminder) {
  await cancelReminderNotification(reminder.id);
  const trigger = computeTriggerDate(reminder.targetDate, reminder.leadTimeDays || 7);
  const isCheck = reminder.reminderType === 'check';
  const targetLabel = reminder.targetDate ? new Date(reminder.targetDate).toLocaleDateString('el-GR') : '';
  const title = isCheck ? '🔧 Χρειάζεται έλεγχος' : '⏰ Πλησιάζει λήξη';
  const body = isCheck
    ? `${reminder.title} — προγραμματισμένος έλεγχος στις ${targetLabel}`
    : `${reminder.title} λήγει στις ${targetLabel}`;
  await scheduleAt(reminder.id, trigger, { title, body });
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

// entity: { id, expiryDate, kindLabel, notifyMode, notifyLeadDays }
// kindLabel π.χ. "ΚΤΕΟ", "Κάρτα καυσαερίων", "Ασφάλεια"
export async function scheduleExpiryNotifications(entity) {
  await cancelExpiryNotifications(entity.id);
  if (!entity.expiryDate || entity.notifyMode === 'none') return;

  const targetLabel = new Date(entity.expiryDate).toLocaleDateString('el-GR');
  const content = {
    title: '⏰ Πλησιάζει λήξη',
    body: `${entity.kindLabel} λήγει στις ${targetLabel}`,
  };

  if (entity.notifyMode === 'custom') {
    const trigger = computeTriggerDate(entity.expiryDate, entity.notifyLeadDays || 7);
    await scheduleAt(`${entity.id}-expcustom`, trigger, content);
    return;
  }

  // 'auto' (προεπιλογή) — 14 / 7 / 1 ημέρες πριν
  for (const days of AUTO_EXPIRY_OFFSETS) {
    const trigger = computeTriggerDate(entity.expiryDate, days);
    await scheduleAt(`${entity.id}-exp${days}`, trigger, content);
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

// ---------------------------------------------------------------------------
// Ειδοποίηση για service βάσει χιλιομέτρων.
// Σε αντίθεση με τις ημερομηνίες, τα χιλιόμετρα δεν μπορούν να προγραμματιστούν
// εκ των προτέρων — η ειδοποίηση στέλνεται μόλις η εφαρμογή «δει» ότι ο κανόνας
// πλησίασε/ξεπέρασε το όριο (π.χ. μετά από νέο ανεφοδιασμό ή service με
// χιλιόμετρα). Στέλνεται μία φορά ανά αλλαγή κατάστασης (soon → overdue).
// ---------------------------------------------------------------------------
export async function notifyServiceKm(identifier, title, body) {
  const granted = await ensureNotificationPermission();
  if (!granted) return;
  try {
    await Notifications.scheduleNotificationAsync({
      identifier,
      content: { title, body, channelId: 'reminders' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 3,
        repeats: false,
      },
    });
  } catch (e) {
    // αν αποτύχει, η κατάσταση παραμένει ορατή μέσα στην εφαρμογή
  }
}

// Γενική μίας-χρήσης ειδοποίηση σε συγκεκριμένη ημερομηνία/ώρα (π.χ. υπενθύμιση backup).
export async function scheduleOneShot(identifier, date, content) {
  await scheduleAt(identifier, date, content);
}
