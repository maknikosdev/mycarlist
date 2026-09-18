import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { sumField } from './calculations';

function fmtDate(d, dateLocale) {
  if (!d) return '—';
  const parsed = new Date(d);
  if (isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString(dateLocale);
}

function fmtMoney(n) {
  const num = Number(n);
  if (!n || isNaN(num)) return '—';
  return `${num.toFixed(2)} €`;
}

function esc(s) {
  if (s === null || s === undefined) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function section(title, rows, columns) {
  if (!rows.length) {
    return `
      <div class="section">
        <h2>${esc(title)}</h2>
        <p class="empty">—</p>
      </div>
    `;
  }
  const head = columns.map((c) => `<th>${esc(c.label)}</th>`).join('');
  const body = rows
    .map(
      (r) =>
        `<tr>${columns.map((c) => `<td>${esc(c.value(r) ?? '—')}</td>`).join('')}</tr>`
    )
    .join('');
  return `
    <div class="section">
      <h2>${esc(title)}</h2>
      <table>
        <thead><tr>${head}</tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>
  `;
}

// Χτίζει το πλήρες HTML της αναφοράς για ένα όχημα, με βάση όλα τα δεδομένα
// του (καύσιμα, service, ελαστικά, ΚΤΕΟ, κάρτα καυσαερίων, ασφάλεια,
// έγγραφα). Το HTML αυτό μετατρέπεται σε PDF από το expo-print.
export function buildVehicleReportHtml({
  vehicle,
  fuelEntries,
  serviceEntries,
  tireEntries,
  kteoEntries,
  emissionsEntries,
  insuranceEntries,
  documentEntries,
  t,
  dateLocale,
}) {
  const isMoto = vehicle.type === 'moto';
  const vehicleTitle = [vehicle.brand, vehicle.model].filter(Boolean).join(' ') || (isMoto ? t('vehicleTypes.moto') : t('vehicleTypes.car'));

  const totalFuel = sumField(fuelEntries, 'totalCost');
  const totalService = sumField(serviceEntries, 'cost');
  const totalTires = sumField(tireEntries, 'cost');
  const totalKteo = sumField(kteoEntries, 'cost');
  const totalEmissions = sumField(emissionsEntries, 'cost');
  const totalInsurance = sumField(insuranceEntries, 'cost');
  const grandTotal = totalFuel + totalService + totalTires + totalKteo + totalEmissions + totalInsurance;

  const infoRows = [
    [t('vehicle.type'), isMoto ? t('vehicleTypes.moto') : t('vehicleTypes.car')],
    [t('vehicle.brand'), vehicle.brand],
    [t('vehicle.model'), vehicle.model],
    [t('vehicle.year'), vehicle.year],
    [t('vehicle.cc'), vehicle.cc],
    [t('vehicle.plate'), vehicle.plate],
    [t('vehicle.vin'), vehicle.vin],
    [t('vehicle.mileage'), vehicle.mileage ? `${vehicle.mileage} km` : null],
  ].filter(([, v]) => v);

  const fuelSection = section(
    t('fuel.title'),
    [...fuelEntries].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [
      { label: t('common.date'), value: (r) => fmtDate(r.date, dateLocale) },
      { label: t('vehicle.mileage'), value: (r) => (r.mileage ? `${r.mileage} km` : '—') },
      { label: t('fuel.station'), value: (r) => r.station },
      { label: t('common.cost'), value: (r) => fmtMoney(r.totalCost) },
    ]
  );

  const serviceSection = section(
    t('service.title'),
    [...serviceEntries].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [
      { label: t('common.date'), value: (r) => fmtDate(r.date, dateLocale) },
      { label: t('vehicle.mileage'), value: (r) => (r.mileage ? `${r.mileage} km` : '—') },
      { label: t('service.garage'), value: (r) => r.garage },
      { label: t('service.partsUsed'), value: (r) => (Array.isArray(r.partsUsed) ? r.partsUsed.join(', ') : '') },
      { label: t('common.cost'), value: (r) => fmtMoney(r.cost) },
    ]
  );

  const tiresSection = section(
    t('tires.title'),
    [...tireEntries].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [
      { label: t('common.date'), value: (r) => fmtDate(r.date, dateLocale) },
      { label: t('tires.position'), value: (r) => r.position },
      { label: t('vehicle.brand'), value: (r) => [r.brand, r.model].filter(Boolean).join(' ') },
      { label: t('vehicle.mileage'), value: (r) => (r.mileage ? `${r.mileage} km` : '—') },
      { label: t('common.cost'), value: (r) => fmtMoney(r.cost) },
    ]
  );

  const kteoSection = section(
    t('kteo.title'),
    [...kteoEntries].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [
      { label: t('expiryShared.issueDate'), value: (r) => fmtDate(r.date, dateLocale) },
      { label: t('expiryShared.expiryDate'), value: (r) => fmtDate(r.expiry, dateLocale) },
      { label: t('common.cost'), value: (r) => fmtMoney(r.cost) },
    ]
  );

  const emissionsSection = section(
    t('emissions.title'),
    [...emissionsEntries].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [
      { label: t('expiryShared.issueDate'), value: (r) => fmtDate(r.date, dateLocale) },
      { label: t('expiryShared.expiryDate'), value: (r) => fmtDate(r.expiry, dateLocale) },
      { label: t('common.cost'), value: (r) => fmtMoney(r.cost) },
    ]
  );

  const insuranceSection = section(
    t('insurance.title'),
    [...insuranceEntries].sort((a, b) => new Date(b.start) - new Date(a.start)),
    [
      { label: t('insurance.company'), value: (r) => r.company },
      { label: t('insurance.start'), value: (r) => fmtDate(r.start, dateLocale) },
      { label: t('insurance.end'), value: (r) => fmtDate(r.end, dateLocale) },
      { label: t('common.cost'), value: (r) => fmtMoney(r.cost) },
    ]
  );

  const documentsSection = section(
    t('documents.title'),
    [...documentEntries].sort((a, b) => new Date(b.issueDate || 0) - new Date(a.issueDate || 0)),
    [
      { label: t('documents.title'), value: (r) => r.title },
      { label: t('expiryShared.issueDate'), value: (r) => fmtDate(r.issueDate, dateLocale) },
      { label: t('expiryShared.expiryDate'), value: (r) => fmtDate(r.expiryDate, dateLocale) },
    ]
  );

  const generatedAt = new Date().toLocaleString(dateLocale);

  return `
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          * { box-sizing: border-box; }
          body { font-family: -apple-system, Roboto, Helvetica, Arial, sans-serif; color: #1a1a1a; padding: 24px; }
          h1 { font-size: 22px; margin-bottom: 4px; }
          .subtitle { color: #666; font-size: 12px; margin-bottom: 20px; }
          .info-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
          .info-table td { padding: 4px 8px; font-size: 13px; border-bottom: 1px solid #eee; }
          .info-table td:first-child { color: #666; width: 40%; }
          .totals { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 24px; }
          .totals .box { border: 1px solid #eee; border-radius: 8px; padding: 10px 14px; min-width: 120px; }
          .totals .box .label { font-size: 11px; color: #666; }
          .totals .box .value { font-size: 16px; font-weight: 700; margin-top: 2px; }
          .section { margin-bottom: 22px; page-break-inside: avoid; }
          .section h2 { font-size: 15px; border-bottom: 2px solid #FF7A1A; padding-bottom: 4px; margin-bottom: 8px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th { text-align: left; background: #f5f5f5; padding: 6px 8px; font-weight: 700; }
          td { padding: 6px 8px; border-bottom: 1px solid #eee; }
          .empty { color: #999; font-size: 12px; }
          .footer { margin-top: 30px; font-size: 10px; color: #999; text-align: center; }
        </style>
      </head>
      <body>
        <h1>${esc(vehicleTitle)}</h1>
        <div class="subtitle">MyCarList — ${esc(generatedAt)}</div>

        <table class="info-table">
          ${infoRows.map(([label, value]) => `<tr><td>${esc(label)}</td><td>${esc(value)}</td></tr>`).join('')}
        </table>

        <div class="totals">
          <div class="box"><div class="label">${esc(t('fuel.title'))}</div><div class="value">${fmtMoney(totalFuel)}</div></div>
          <div class="box"><div class="label">${esc(t('service.title'))}</div><div class="value">${fmtMoney(totalService)}</div></div>
          <div class="box"><div class="label">${esc(t('tires.title'))}</div><div class="value">${fmtMoney(totalTires)}</div></div>
          <div class="box"><div class="label">${esc(t('kteo.title'))}</div><div class="value">${fmtMoney(totalKteo)}</div></div>
          <div class="box"><div class="label">${esc(t('emissions.title'))}</div><div class="value">${fmtMoney(totalEmissions)}</div></div>
          <div class="box"><div class="label">${esc(t('insurance.title'))}</div><div class="value">${fmtMoney(totalInsurance)}</div></div>
          <div class="box" style="border-color:#FF7A1A;"><div class="label">${esc(t('statistics.totalOwnership'))}</div><div class="value">${fmtMoney(grandTotal)}</div></div>
        </div>

        ${fuelSection}
        ${serviceSection}
        ${tiresSection}
        ${kteoSection}
        ${emissionsSection}
        ${insuranceSection}
        ${documentsSection}

        <div class="footer">MyCarList — ${esc(generatedAt)}</div>
      </body>
    </html>
  `;
}

// Δημιουργεί το PDF (μέσω expo-print) και ανοίγει το native share sheet
// (μέσω expo-sharing) ώστε ο χρήστης να το στείλει, να το αποθηκεύσει, ή
// να το δείξει απευθείας σε μηχανικό/αγοραστή.
export async function exportVehiclePdf(reportData) {
  const html = buildVehicleReportHtml(reportData);
  const { uri } = await Print.printToFileAsync({ html, base64: false });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
  }
  return uri;
}
