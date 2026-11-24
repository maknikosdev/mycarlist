import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { KEYS, loadJSON, saveJSON, uid } from '../utils/storage';
import { defaultCarParts } from '../data/carParts';
import { defaultMotoParts } from '../data/motoParts';
import {
  rescheduleAllReminders,
  scheduleReminderNotification,
  cancelReminderNotification,
  rescheduleAllExpiryNotifications,
  notifyServiceKm,
} from '../utils/notifications';
import { latestMileage, kmRuleStatus } from '../utils/calculations';
import { scheduleBackupReminder } from '../utils/backupReminder';
import { useLanguage } from '../i18n/LanguageContext';

const VehicleContext = createContext();
const MAX_VEHICLES = 10;

function now() {
  return new Date().toISOString();
}

export function VehicleProvider({ children }) {
  const { t } = useLanguage();
  const tRef = useRef(t);
  tRef.current = t;

  const [ready, setReady] = useState(false);

  const [vehicles, setVehicles] = useState([]);
  const [activeVehicleId, setActiveVehicleIdState] = useState(null);
  const [fuelEntries, setFuelEntries] = useState([]);
  const [serviceEntries, setServiceEntries] = useState([]);
  const [serviceRules, setServiceRules] = useState([]); // κανόνες service βάσει χλμ
  const [parts, setParts] = useState([]); // {id, vehicleId, name}
  const [tireEntries, setTireEntries] = useState([]);
  const [kteoEntries, setKteoEntries] = useState([]);
  const [emissionsEntries, setEmissionsEntries] = useState([]);
  const [insuranceEntries, setInsuranceEntries] = useState([]);
  const [documentEntries, setDocumentEntries] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [units, setUnits] = useState('metric');

  const loadAll = useCallback(async () => {
    const [v, active, f, s, p, t, k, em, ins, docs, u, rem, rules] = await Promise.all([
      loadJSON(KEYS.VEHICLES, []),
      loadJSON(KEYS.ACTIVE_VEHICLE, null),
      loadJSON(KEYS.FUEL, []),
      loadJSON(KEYS.SERVICE, []),
      loadJSON(KEYS.PARTS, []),
      loadJSON(KEYS.TIRES, []),
      loadJSON(KEYS.KTEO, []),
      loadJSON(KEYS.EMISSIONS, []),
      loadJSON(KEYS.INSURANCE, []),
      loadJSON(KEYS.DOCUMENTS, []),
      loadJSON(KEYS.UNITS, 'metric'),
      loadJSON(KEYS.REMINDERS, []),
      loadJSON(KEYS.SERVICE_RULES, []),
    ]);
    // Συμβατότητα με παλιότερη έκδοση όπου parts ήταν {vehicleId: [names]} αντί για array εγγραφών.
    const partsArray = Array.isArray(p)
      ? p
      : Object.entries(p || {}).flatMap(([vehicleId, names]) =>
          (names || []).map((name) => ({ id: uid(), vehicleId, name }))
        );

    setVehicles((v || []).filter((x) => !x.deleted));
    setActiveVehicleIdState(active || v.find((x) => !x.deleted)?.id || null);
    setFuelEntries((f || []).filter((x) => !x.deleted));
    setServiceEntries((s || []).filter((x) => !x.deleted));
    setServiceRules((Array.isArray(rules) ? rules : []).filter((x) => !x.deleted));
    setParts(partsArray.filter((x) => !x.deleted));
    setTireEntries((t || []).filter((x) => !x.deleted));
    setKteoEntries((k || []).filter((x) => !x.deleted));
    setEmissionsEntries((em || []).filter((x) => !x.deleted));
    setInsuranceEntries((ins || []).filter((x) => !x.deleted));
    setDocumentEntries((docs || []).filter((x) => !x.deleted));
    setReminders((rem || []).filter((x) => !x.deleted));
    setUnits(u);
    setReady(true);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => { if (ready) saveJSON(KEYS.VEHICLES, vehicles); }, [vehicles, ready]);
  useEffect(() => { if (ready) saveJSON(KEYS.ACTIVE_VEHICLE, activeVehicleId); }, [activeVehicleId, ready]);
  useEffect(() => { if (ready) saveJSON(KEYS.FUEL, fuelEntries); }, [fuelEntries, ready]);
  useEffect(() => { if (ready) saveJSON(KEYS.SERVICE, serviceEntries); }, [serviceEntries, ready]);
  useEffect(() => { if (ready) saveJSON(KEYS.SERVICE_RULES, serviceRules); }, [serviceRules, ready]);
  useEffect(() => { if (ready) saveJSON(KEYS.PARTS, parts); }, [parts, ready]);
  useEffect(() => { if (ready) saveJSON(KEYS.TIRES, tireEntries); }, [tireEntries, ready]);
  useEffect(() => { if (ready) saveJSON(KEYS.KTEO, kteoEntries); }, [kteoEntries, ready]);
  useEffect(() => { if (ready) saveJSON(KEYS.EMISSIONS, emissionsEntries); }, [emissionsEntries, ready]);
  useEffect(() => { if (ready) saveJSON(KEYS.INSURANCE, insuranceEntries); }, [insuranceEntries, ready]);
  useEffect(() => { if (ready) saveJSON(KEYS.DOCUMENTS, documentEntries); }, [documentEntries, ready]);
  useEffect(() => { if (ready) saveJSON(KEYS.REMINDERS, reminders); }, [reminders, ready]);
  useEffect(() => { if (ready) saveJSON(KEYS.UNITS, units); }, [units, ready]);

  // ---- Generic CRUD factory ----
  function makeCrud(setter) {
    return {
      add: (vehicleId, entry) => {
        const id = uid();
        const item = { id, vehicleId, createdAt: now(), ...entry };
        setter((prev) => [...prev, item]);
        return id;
      },
      update: (id, patch) => {
        setter((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
      },
      remove: (id) => {
        setter((prev) => prev.filter((e) => e.id !== id));
      },
    };
  }

  const fuelCrud = useMemo(() => makeCrud(setFuelEntries), []);
  const serviceCrud = useMemo(() => makeCrud(setServiceEntries), []);
  const serviceRuleCrud = useMemo(() => makeCrud(setServiceRules), []);
  const tireCrud = useMemo(() => makeCrud(setTireEntries), []);
  const kteoCrud = useMemo(() => makeCrud(setKteoEntries), []);
  const emissionsCrud = useMemo(() => makeCrud(setEmissionsEntries), []);
  const insuranceCrud = useMemo(() => makeCrud(setInsuranceEntries), []);
  const documentCrud = useMemo(() => makeCrud(setDocumentEntries), []);
  const partsCrud = useMemo(() => makeCrud(setParts), []);
  const reminderCrud = useMemo(() => makeCrud(setReminders), []);

  // ---- Vehicles ----
  const addVehicle = useCallback((vehicle) => {
    if (vehicles.length >= MAX_VEHICLES) return { ok: false, reason: 'limit' };
    const id = uid();
    const newVehicle = { id, createdAt: now(), ...vehicle };
    setVehicles((prev) => [...prev, newVehicle]);
    const defaults = vehicle.type === 'moto' ? defaultMotoParts : defaultCarParts;
    const newParts = defaults.map((name) => ({ id: uid(), vehicleId: id, name }));
    setParts((prev) => [...prev, ...newParts]);
    if (!activeVehicleId) setActiveVehicleIdState(id);
    return { ok: true, id };
  }, [vehicles, activeVehicleId]);

  const updateVehicle = useCallback((id, patch) => {
    setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  }, []);

  const deleteVehicle = useCallback((id) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    setFuelEntries((prev) => prev.filter((e) => e.vehicleId !== id));
    setServiceEntries((prev) => prev.filter((e) => e.vehicleId !== id));
    setServiceRules((prev) => prev.filter((e) => e.vehicleId !== id));
    setTireEntries((prev) => prev.filter((e) => e.vehicleId !== id));
    setKteoEntries((prev) => prev.filter((e) => e.vehicleId !== id));
    setEmissionsEntries((prev) => prev.filter((e) => e.vehicleId !== id));
    setInsuranceEntries((prev) => prev.filter((e) => e.vehicleId !== id));
    setDocumentEntries((prev) => prev.filter((e) => e.vehicleId !== id));
    setParts((prev) => prev.filter((e) => e.vehicleId !== id));
    setReminders((prev) => {
      const removed = prev.filter((e) => e.vehicleId === id);
      removed.forEach((r) => cancelReminderNotification(r.id));
      return prev.filter((e) => e.vehicleId !== id);
    });
    setActiveVehicleIdState((cur) => {
      if (cur !== id) return cur;
      const remaining = vehicles.filter((v) => v.id !== id);
      return remaining[0]?.id || null;
    });
  }, [vehicles]);

  const setActiveVehicleId = useCallback((id) => setActiveVehicleIdState(id), []);

  // ---- Parts (custom list per vehicle) ----
  const getParts = useCallback(
    (vehicleId) => parts.filter((p) => p.vehicleId === vehicleId).map((p) => p.name),
    [parts]
  );
  const addPart = useCallback((vehicleId, name) => { partsCrud.add(vehicleId, { name }); }, [partsCrud]);
  const updatePart = useCallback((vehicleId, oldName, newName) => {
    const match = parts.find((p) => p.vehicleId === vehicleId && p.name === oldName);
    if (match) partsCrud.update(match.id, { name: newName });
  }, [parts, partsCrud]);
  const removePart = useCallback((vehicleId, name) => {
    const match = parts.find((p) => p.vehicleId === vehicleId && p.name === name);
    if (match) partsCrud.remove(match.id);
  }, [parts, partsCrud]);

  // ---- Custom reminders (με πραγματικές local notifications) ----
  const addReminder = useCallback((vehicleId, data) => {
    const id = reminderCrud.add(vehicleId, data);
    scheduleReminderNotification({ id, vehicleId, ...data });
    return id;
  }, [reminderCrud]);

  const updateReminder = useCallback((id, patch) => {
    reminderCrud.update(id, patch);
    const current = reminders.find((r) => r.id === id);
    if (current) scheduleReminderNotification({ ...current, ...patch });
  }, [reminderCrud, reminders]);

  const removeReminder = useCallback((id) => {
    reminderCrud.remove(id);
    cancelReminderNotification(id);
  }, [reminderCrud]);

  // Ξαναπρογραμματίζει τις ειδοποιήσεις μία φορά όταν φορτωθούν τα δεδομένα
  // (π.χ. μετά από επανεκκίνηση της εφαρμογής ή restore από backup).
  const remindersRescheduled = useRef(false);
  useEffect(() => {
    if (ready && !remindersRescheduled.current) {
      remindersRescheduled.current = true;
      rescheduleAllReminders(reminders);
      scheduleBackupReminder();

      const expiryEntities = [
        ...kteoEntries.map((e) => ({ id: e.id, expiryDate: e.expiry, kindLabel: 'ΚΤΕΟ', notifyMode: e.notifyMode || 'auto', notifyLeadDays: e.notifyLeadDays, deleted: e.deleted })),
        ...emissionsEntries.map((e) => ({ id: e.id, expiryDate: e.expiry, kindLabel: 'Κάρτα καυσαερίων', notifyMode: e.notifyMode || 'auto', notifyLeadDays: e.notifyLeadDays, deleted: e.deleted })),
        ...insuranceEntries.map((e) => ({ id: e.id, expiryDate: e.end, kindLabel: 'Ασφάλεια', notifyMode: e.notifyMode || 'auto', notifyLeadDays: e.notifyLeadDays, deleted: e.deleted })),
      ];
      rescheduleAllExpiryNotifications(expiryEntities);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // ---- Service βάσει χλμ ----
  // Τρέχοντα χλμ ενός οχήματος = μεγαλύτερη καταγεγραμμένη τιμή (όχημα, καύσιμα, service).
  const mileageOf = useCallback(
    (vehicle) =>
      latestMileage(
        vehicle,
        fuelEntries.filter((e) => e.vehicleId === vehicle.id),
        serviceEntries.filter((e) => e.vehicleId === vehicle.id)
      ),
    [fuelEntries, serviceEntries]
  );

  // Σημαίνει «έγινε»: ο μετρητής του κανόνα ξεκινά ξανά από τα τρέχοντα χλμ (ή από km που δίνει ο χρήστης).
  const completeServiceRule = useCallback(
    (id, km) => {
      const rule = serviceRules.find((r) => r.id === id);
      if (!rule) return;
      const vehicle = vehicles.find((v) => v.id === rule.vehicleId);
      const current = vehicle ? mileageOf(vehicle) : null;
      const doneKm = km !== undefined && km !== null ? Number(km) : current;
      if (doneKm === null || doneKm === undefined || isNaN(doneKm)) return;
      serviceRuleCrud.update(id, {
        lastKm: doneKm,
        lastDate: new Date().toISOString().slice(0, 10),
        notifiedState: 'ok',
      });
    },
    [serviceRules, vehicles, mileageOf, serviceRuleCrud]
  );

  // Έλεγχος κανόνων κάθε φορά που αλλάζουν χιλιόμετρα ή κανόνες. Στέλνει
  // ειδοποίηση μία φορά ανά αλλαγή κατάστασης (ok → soon → overdue).
  useEffect(() => {
    if (!ready || serviceRules.length === 0) return;
    serviceRules.forEach((rule) => {
      const vehicle = vehicles.find((v) => v.id === rule.vehicleId);
      if (!vehicle) return;
      const info = kmRuleStatus(rule, mileageOf(vehicle));
      if (info.status === 'unknown') return;
      const state = info.status; // ok | soon | overdue
      if (state === (rule.notifiedState || 'ok')) return;
      if (state !== 'ok') {
        const vehicleName = [vehicle.brand, vehicle.model].filter(Boolean).join(' ') || vehicle.plate || '';
        const translate = tRef.current;
        const km = Math.abs(Math.round(info.remainingKm)).toLocaleString('el-GR');
        notifyServiceKm(
          `${rule.id}-km-${state}`,
          state === 'overdue' ? translate('serviceRules.notifyOverdueTitle') : translate('serviceRules.notifySoonTitle'),
          state === 'overdue'
            ? translate('serviceRules.notifyOverdueBody', { name: rule.name, vehicle: vehicleName, km })
            : translate('serviceRules.notifySoonBody', { name: rule.name, vehicle: vehicleName, km })
        );
      }
      serviceRuleCrud.update(rule.id, { notifiedState: state });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, serviceRules, fuelEntries, serviceEntries, vehicles]);

  const activeVehicle = useMemo(
    () => vehicles.find((v) => v.id === activeVehicleId) || null,
    [vehicles, activeVehicleId]
  );

  const byVehicle = useCallback(
    (arr, vehicleId) => arr.filter((e) => e.vehicleId === (vehicleId || activeVehicleId)),
    [activeVehicleId]
  );

  // Καλείται μετά από επαναφορά αντιγράφου ασφαλείας (JSON import) ώστε το
  // context να ξαναδιαβάσει τα φρέσκα δεδομένα από το AsyncStorage.
  const reloadFromStorage = useCallback(() => {
    remindersRescheduled.current = false;
    return loadAll();
  }, [loadAll]);

  const value = {
    ready,
    vehicles,
    maxVehicles: MAX_VEHICLES,
    activeVehicleId,
    activeVehicle,
    setActiveVehicleId,
    addVehicle,
    updateVehicle,
    deleteVehicle,

    fuelEntries, fuelCrud,
    serviceEntries, serviceCrud,
    serviceRules, serviceRuleCrud, completeServiceRule, mileageOf,
    tireEntries, tireCrud,
    kteoEntries, kteoCrud,
    emissionsEntries, emissionsCrud,
    insuranceEntries, insuranceCrud,
    documentEntries, documentCrud,
    reminders, addReminder, updateReminder, removeReminder,

    getParts, addPart, updatePart, removePart,

    units, setUnits,
    byVehicle,

    reloadFromStorage,
  };

  return <VehicleContext.Provider value={value}>{children}</VehicleContext.Provider>;
}

export function useVehicles() {
  return useContext(VehicleContext);
}
