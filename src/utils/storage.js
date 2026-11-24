import AsyncStorage from '@react-native-async-storage/async-storage';
import { markBackupDone } from './backupReminder';

export const KEYS = {
  VEHICLES: '@autovault/vehicles',
  ACTIVE_VEHICLE: '@autovault/active_vehicle',
  FUEL: '@autovault/fuel',
  SERVICE: '@autovault/service',
  PARTS: '@autovault/parts',
  TIRES: '@autovault/tires',
  KTEO: '@autovault/kteo',
  EMISSIONS: '@autovault/emissions',
  INSURANCE: '@autovault/insurance',
  DOCUMENTS: '@autovault/documents',
  UNITS: '@autovault/units',
  REMINDERS: '@autovault/reminders',
  SERVICE_RULES: '@autovault/service_rules',
};

export async function loadJSON(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

export async function saveJSON(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

export function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export async function exportAllData() {
  const all = {};
  for (const [name, key] of Object.entries(KEYS)) {
    all[name] = await loadJSON(key, null);
  }
  // Σημειώνει ότι έγινε backup (για την υπενθύμιση backup στις Ρυθμίσεις)
  markBackupDone().catch(() => {});
  return all;
}

// Συμβατότητα: παλιά backup (χωρίς SERVICE_RULES) εισάγονται κανονικά — το
// κλειδί που λείπει απλά παραμένει όπως είναι.
export async function importAllData(data) {
  for (const [name, key] of Object.entries(KEYS)) {
    if (data[name] !== undefined) {
      await saveJSON(key, data[name]);
    }
  }
}

export async function resetAllData() {
  const values = Object.values(KEYS);
  await AsyncStorage.multiRemove(values);
}
