// Estonian motor vehicle tax (mootorsõidukimaks) and registration fee (registreerimistasu) for M1 cars.
// Source, read 04.12.2026 on Riigi Teataja:
//   annual tax  — Mootorsõidukimaksu seadus § 12 and § 14 (redaction 01.01.2026–31.12.2026, RT I, 14.11.2025, 27)
//   reg. fee    — Liiklusseadus § 190^22 and § 190^24 (redaction 01.10.2026–31.12.2026, RT I, 11.07.2026, 45)
// Not covered: N1 rates (M1 with > 7 seats or body "elamu" are taxed as N1), the per-child reduction (§ 15^1),
// exemptions (§ 15) and part-year periods. Results are indicative; the register data decides.

const round2 = (v) => Math.round(v * 100) / 100;

/** Sum over CO2 bands: every gram inside [from, to] costs `rate`. */
function bandSum(co2, bands) {
  let sum = 0;
  for (const [from, to, rate] of bands) {
    if (co2 < from) break;
    sum += (Math.min(co2, to) - from + 1) * rate;
  }
  return sum;
}

const TAX_BANDS = [[118, 150, 3], [151, 200, 3.5], [201, Infinity, 4]];
const FEE_BANDS = [[1, 117, 5], [118, 150, 10], [151, 200, 30], [201, Infinity, 50]];

/** Whole years between two dates (the anniversary day counts as a full year). */
export function fullYears(from, to) {
  const a = new Date(from); const b = new Date(to);
  let years = b.getFullYear() - a.getFullYear();
  if (b.getMonth() < a.getMonth() || (b.getMonth() === a.getMonth() && b.getDate() < a.getDate())) years -= 1;
  return Math.max(0, years);
}

/**
 * CO2 used for the CO2 part (WLTP grams per km), or null for fully electric / plug-in without CO2 data.
 * car: { co2Wltp, co2Nedc, fuel: 'petrol'|'diesel'|'electric'|..., hybrid: null|'OVC-HEV'|'NOVC-HEV',
 *        powerKw, emptyMassKg, ageYears }
 */
function co2For(car) {
  if (car.co2Wltp != null && car.co2Wltp !== '') return Number(car.co2Wltp);
  if (car.co2Nedc != null && car.co2Nedc !== '') return Number(car.co2Nedc) * 1.21;
  // No CO2 in the register: reference value from power, empty mass and age (§ 12 lg 3–5)
  if (car.hybrid === 'OVC-HEV') return null;
  let ref = Math.round(Number(car.powerKw || 0) * 0.29 + Number(car.emptyMassKg || 0) * 0.07 + car.ageYears * 4.92);
  if (car.hybrid === 'NOVC-HEV') ref -= car.fuel === 'diesel' ? 52 : 39;
  else if (car.fuel === 'diesel') ref -= 35;
  return Math.min(Math.max(ref, 0), 350);
}

const massPart = (fullMassKg, threshold, rate, cap) => Math.min(Math.max(0, Number(fullMassKg || 0) - threshold) * rate, cap);

/** Age coefficient of the annual tax (MSMS § 14) by full years since first registration on 1 January. */
export function taxAgeFactor(years) {
  if (years >= 20) return 0;
  if (years >= 15) return 0.1;
  const table = { 5: 0.92, 6: 0.84, 7: 0.75, 8: 0.67, 9: 0.59, 10: 0.51, 11: 0.43, 12: 0.35, 13: 0.26, 14: 0.18 };
  return years >= 5 ? table[years] : 1;
}

/** Age coefficient of the registration fee (LS § 190^24). */
export function feeAgeFactor(years) {
  const table = [1, 0.87, 0.75, 0.65, 0.56, 0.48, 0.42, 0.36, 0.31, 0.26, 0.22, 0.19, 0.16, 0.14, 0.12, 0.10, 0.09, 0.08, 0.07, 0.06, 0.05];
  return table[Math.min(years, 20)];
}

/**
 * car: { firstRegistration: 'YYYY-MM-DD', fuel, hybrid, co2Wltp, co2Nedc, fullMassKg, emptyMassKg, powerKw }
 * opts: { taxYear (default current), feeDate (default 1 January of taxYear, like the Transpordiamet calculator
 *         for a chosen year; checked 04.12.2026: 2007 diesel, no CO2, 110 kW, 1660/2105 kg → fee 340,75 €) }
 * Returns { annualTax, registrationFee, details }.
 */
export function estonianCarTax(car, { taxYear = new Date().getFullYear(), feeDate = `${taxYear}-01-01` } = {}) {
  const electric = car.fuel === 'electric';
  const plugIn = car.hybrid === 'OVC-HEV';

  // Annual tax: age on 1 January of the tax year
  const taxAge = fullYears(car.firstRegistration, `${taxYear}-01-01`);
  const taxCo2 = electric ? null : co2For({ ...car, ageYears: taxAge });
  const taxBase = 50;
  const taxCo2Part = taxCo2 == null ? 0 : bandSum(Math.round(taxCo2), TAX_BANDS);
  const taxMass = electric ? massPart(car.fullMassKg, 2400, 0.4, 440) : massPart(car.fullMassKg, plugIn ? 2200 : 2000, 0.4, 400);
  const taxFactor = taxAgeFactor(taxAge);
  const annualTax = round2(taxBase + (taxCo2Part + taxMass) * taxFactor);

  // Registration fee: age on the day of registration / first change of owner
  const feeAge = fullYears(car.firstRegistration, feeDate);
  let feeCo2 = electric ? null : co2For({ ...car, ageYears: feeAge });
  if (plugIn && car.co2Wltp == null && car.co2Nedc == null) feeCo2 = 46; // § 190^22 lg 7
  const feeBase = 150;
  const feeCo2Part = feeCo2 == null ? 0 : bandSum(Math.round(feeCo2), FEE_BANDS);
  const feeMass = electric ? massPart(car.fullMassKg, 2400, 2, 2200) : massPart(car.fullMassKg, plugIn ? 2200 : 2000, 2, 2000);
  const feeFactor = feeAgeFactor(feeAge);
  const registrationFee = round2(feeBase + (feeCo2Part + feeMass) * feeFactor);

  return {
    annualTax,
    registrationFee,
    details: {
      tax: { ageYears: taxAge, co2: taxCo2, base: taxBase, co2Part: taxCo2Part, massPart: taxMass, factor: taxFactor },
      fee: { ageYears: feeAge, co2: feeCo2, base: feeBase, co2Part: feeCo2Part, massPart: feeMass, factor: feeFactor },
    },
  };
}

/**
 * Tax and fee for a listing (cars table row), or null when the listing lacks the data the law needs.
 * Needs: year, full mass (weight_max_kg), and for non-electric cars CO2 or power + empty mass; > 7 seats
 * (N1 rates) is not supported. CO2 method is not stored: cars from 2019 on are taken as WLTP, older as NEDC.
 */
export function listingCarTax(car, taxYear = new Date().getFullYear()) {
  const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
  const year = num(car?.year);
  const fullMassKg = num(car?.weight_max_kg);
  if (!year || year > taxYear || !fullMassKg) return null;
  if ((num(car.seats) ?? 5) > 7) return null;
  const month = Math.min(Math.max(num(car.month_of_manufacture) || 7, 1), 12); // unknown month: mid-year
  const fuel = String(car.fuel_type || '').toLowerCase();
  const electric = fuel === 'electric';
  const hybrid = fuel === 'plugin_hybrid' ? 'OVC-HEV' : fuel === 'hybrid' ? 'NOVC-HEV' : null;
  const co2 = num(car.co2_emissions);
  const powerKw = num(car.engine_power) != null ? num(car.engine_power) * 0.7355 : null; // engine_power is in hp
  const emptyMassKg = num(car.weight_empty_kg);
  if (!electric && co2 == null && hybrid !== 'OVC-HEV' && (powerKw == null || emptyMassKg == null)) return null;
  return estonianCarTax({
    firstRegistration: `${year}-${String(month).padStart(2, '0')}-01`,
    fuel: electric ? 'electric' : fuel.startsWith('diesel') ? 'diesel' : 'petrol',
    hybrid,
    co2Wltp: co2 != null && year >= 2019 ? co2 : null,
    co2Nedc: co2 != null && year < 2019 ? co2 : null,
    fullMassKg, emptyMassKg, powerKw,
  }, { taxYear });
}
