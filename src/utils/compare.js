import {
  averageConsumption,
  averageFuelPrice,
  inPeriod,
  latestMileage,
  sumField,
} from './calculations';

// Στατιστικά ενός οχήματος για σύγκριση. period: 'all' | 'year' | '3m'
// Επιστρέφει null όπου δεν υπάρχουν αρκετά δεδομένα.
export function vehicleCompareStats(vehicle, data, period) {
  const pick = (arr, field = 'date') =>
    arr.filter((e) => e.vehicleId === vehicle.id && inPeriod(e[field] || e.date || e.start || e.end, period));
  const fuel = pick(data.fuel);
  const service = pick(data.service);
  const tires = pick(data.tires);
  const insurance = pick(data.insurance, 'start');
  const kteo = pick(data.kteo);

  const fuelCost = sumField(fuel, 'totalCost');
  const serviceCost = sumField(service, 'cost');
  const tiresCost = sumField(tires, 'cost');
  const insuranceCost = sumField(insurance, 'cost');
  const kteoCost = sumField(kteo, 'cost');
  const totalCost = fuelCost + serviceCost + tiresCost + insuranceCost + kteoCost;

  const allFuel = data.fuel.filter((e) => e.vehicleId === vehicle.id);
  const allService = data.service.filter((e) => e.vehicleId === vehicle.id);
  const mileage = latestMileage(vehicle, allFuel, allService);

  // Χιλιόμετρα που διανύθηκαν μέσα στην περίοδο (από τις καταγραφές χιλιομέτρων)
  const readings = [...fuel, ...service].map((e) => Number(e.mileage)).filter((n) => n > 0 && !isNaN(n));
  const kmInPeriod = readings.length >= 2 ? Math.max(...readings) - Math.min(...readings) : null;

  let costPerKm = null;
  if (period === 'all') {
    costPerKm = mileage && totalCost ? totalCost / mileage : null;
  } else {
    costPerKm = kmInPeriod && totalCost ? totalCost / kmInPeriod : null;
  }

  return {
    totalCost,
    fuelCost,
    serviceCost,
    costPerKm,
    mileage,
    consumption: vehicle.fuelType === 'electric' ? null : averageConsumption(fuel),
    fuelPrice: vehicle.fuelType === 'electric' ? null : averageFuelPrice(fuel),
    fuelUps: fuel.length,
    services: service.length,
  };
}
