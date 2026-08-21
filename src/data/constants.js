// Όλες οι λίστες επιλογών είναι συναρτήσεις που παίρνουν το t() του τρέχοντος
// LanguageContext και επιστρέφουν τις μεταφρασμένες επιλογές — έτσι
// ανανεώνονται αυτόματα όταν ο χρήστης αλλάζει γλώσσα.

export function getVehicleTypes(t) {
  return [
    { key: 'car', label: t('vehicleTypes.car'), icon: 'car-sport' },
    { key: 'moto', label: t('vehicleTypes.moto'), icon: 'bicycle' },
  ];
}

export function getFuelTypes(t) {
  return [
    { key: 'petrol', label: t('fuelTypes.petrol') },
    { key: 'diesel', label: t('fuelTypes.diesel') },
    { key: 'lpg', label: t('fuelTypes.lpg') },
    { key: 'cng', label: t('fuelTypes.cng') },
    { key: 'electric', label: t('fuelTypes.electric') },
  ];
}

export const PETROL_QUALITIES = ['95', '98', '100'];
export function getDieselQualities(t) {
  return [t('fuel.dieselStandard'), 'Premium'];
}

export function getCarTirePositions(t) {
  return [
    { key: 'set', label: t('tires.posSetCar') },
    { key: 'front', label: t('tires.posFront') },
    { key: 'rear', label: t('tires.posRear') },
  ];
}

export function getMotoTirePositions(t) {
  return [
    { key: 'front', label: t('tires.posFrontMoto') },
    { key: 'rear', label: t('tires.posRearMoto') },
  ];
}

export const REMINDER_OFFSETS = {
  kteo: [14, 7, 0],
  emissions: [14, 7, 0],
  insurance: [14, 7, 0],
  tires: { months: 2, km: 2000 },
};

export function getUnitSystems(t) {
  return [
    { key: 'metric', label: t('unitSystems.metric') },
    { key: 'imperial', label: t('unitSystems.imperial') },
  ];
}

export function getReminderTypes(t) {
  return [
    { key: 'expiry', label: t('reminderTypes.expiry') },
    { key: 'check', label: t('reminderTypes.check') },
  ];
}

export function getLeadTimeOptions(t) {
  return [
    { key: '7', label: t('leadTimes.week') },
    { key: '14', label: t('leadTimes.twoWeeks') },
    { key: '30', label: t('leadTimes.month') },
    { key: 'custom', label: t('leadTimes.custom') },
  ];
}

export function getDocTypes(t) {
  return [
    { key: 'license', label: t('docTypes.license') },
    { key: 'insurance', label: t('docTypes.insurance') },
    { key: 'kteo', label: t('docTypes.kteo') },
    { key: 'emissions', label: t('docTypes.emissions') },
    { key: 'tax', label: t('docTypes.tax') },
    { key: 'other', label: t('docTypes.other') },
  ];
}

export function getNotifyModeOptions(t) {
  return [
    { key: 'auto', label: t('notifyModes.auto') },
    { key: 'custom', label: t('notifyModes.custom') },
    { key: 'none', label: t('notifyModes.none') },
  ];
}
