// Reference market prices for the most common models in the Baltics (asking prices, EUR, December 2026).
// Compiled from listings on auto24.ee, autoportaal.ee, ss.lv and autoplius.lt and Baltic market reports
// (avg 3-year-old car: EE ≈ €15 000, LT ≈ €13 500, LV ≈ €12 000). Each row is the typical asking price of
// a car of `year` with ~17 000 km per year, petrol/diesel, mid trim. It is an indicative reference, not a quote:
// prices for a given car are re-scaled by age and mileage below. Update the table about once a quarter.

const KM_PER_YEAR = 17000;
const NOW_YEAR = 2026;

// brand|model (lower case, model's first word) -> [year, price, segment]
const REFERENCE = {
  'toyota|rav4': [2020, 23500, 'suv'],
  'toyota|corolla': [2020, 16500, 'economy'],
  'toyota|land': [2017, 32000, 'suv'],        // Land Cruiser (Prado)
  'toyota|yaris': [2019, 11500, 'economy'],
  'toyota|auris': [2016, 9500, 'economy'],
  'toyota|avensis': [2016, 10500, 'economy'],
  'toyota|c-hr': [2019, 18500, 'suv'],
  'toyota|camry': [2019, 21000, 'economy'],
  'volkswagen|golf': [2019, 14500, 'economy'],
  'volkswagen|passat': [2019, 16500, 'economy'],
  'volkswagen|tiguan': [2020, 22500, 'suv'],
  'volkswagen|touran': [2018, 13500, 'economy'],
  'volkswagen|id.4': [2022, 28000, 'ev'],
  'skoda|octavia': [2021, 18000, 'economy'],
  'skoda|superb': [2018, 16500, 'economy'],
  'skoda|kodiaq': [2020, 23500, 'suv'],
  'skoda|fabia': [2019, 9500, 'economy'],
  'skoda|karoq': [2020, 19500, 'suv'],
  'audi|a3': [2019, 18500, 'premium'],
  'audi|a4': [2020, 24500, 'premium'],
  'audi|a6': [2020, 30500, 'premium'],
  'audi|q5': [2019, 31000, 'premium'],
  'audi|q7': [2019, 41000, 'premium'],
  'bmw|1': [2019, 17500, 'premium'],
  'bmw|3': [2018, 21500, 'premium'],
  'bmw|5': [2019, 29500, 'premium'],
  'bmw|x1': [2019, 22000, 'premium'],
  'bmw|x3': [2020, 33500, 'premium'],
  'bmw|x5': [2019, 45000, 'premium'],
  'mercedes-benz|a': [2019, 19500, 'premium'],
  'mercedes-benz|c': [2019, 24000, 'premium'],
  'mercedes-benz|e': [2019, 31000, 'premium'],
  'mercedes-benz|glc': [2018, 29500, 'premium'],
  'mercedes-benz|gle': [2019, 47000, 'premium'],
  'volvo|xc40': [2020, 26000, 'premium'],
  'volvo|xc60': [2019, 29000, 'premium'],
  'volvo|xc90': [2019, 38000, 'premium'],
  'volvo|v60': [2019, 21000, 'premium'],
  'volvo|v90': [2018, 22500, 'premium'],
  'ford|focus': [2019, 11500, 'economy'],
  'ford|kuga': [2020, 18500, 'suv'],
  'ford|mondeo': [2018, 12500, 'economy'],
  'hyundai|tucson': [2020, 20500, 'suv'],
  'hyundai|i30': [2019, 12000, 'economy'],
  'hyundai|santa': [2019, 24000, 'suv'],
  'kia|sportage': [2019, 17500, 'suv'],
  'kia|ceed': [2019, 12500, 'economy'],
  'kia|niro': [2020, 18500, 'economy'],
  'nissan|qashqai': [2019, 15000, 'suv'],
  'nissan|x-trail': [2019, 18500, 'suv'],
  'nissan|leaf': [2019, 12500, 'ev'],
  'tesla|model': [2020, 24500, 'ev'],         // Model 3; Model Y below
  'tesla|model y': [2022, 33000, 'ev'],
  'porsche|panamera': [2020, 72000, 'premium'],
  'porsche|cayenne': [2019, 58000, 'premium'],
  'porsche|macan': [2019, 42000, 'premium'],
  'alfa romeo|giulia': [2020, 24000, 'premium'],
  'opel|astra': [2019, 10500, 'economy'],
  'opel|insignia': [2019, 13500, 'economy'],
  'peugeot|308': [2019, 11000, 'economy'],
  'peugeot|3008': [2019, 16500, 'suv'],
  'renault|megane': [2019, 10500, 'economy'],
  'honda|cr-v': [2019, 23000, 'suv'],
  'honda|civic': [2019, 15000, 'economy'],
  'mazda|cx-5': [2019, 20500, 'suv'],
  'mazda|6': [2019, 16500, 'economy'],
  'subaru|forester': [2019, 19000, 'suv'],
  'subaru|outback': [2019, 21000, 'suv'],
  'lexus|rx': [2019, 42000, 'premium'],
  'lexus|nx': [2019, 32000, 'premium'],
  'mitsubishi|outlander': [2019, 17500, 'suv'],
  'land rover|range': [2019, 52000, 'premium'],
};

// Same car, different country (Baltic average = 1). Estonia is the most expensive market,
// Lithuania (import hub) is cheapest for premium cars and older diesels.
export const COUNTRY_INDEX = {
  economy: { EE: 1.04, LV: 0.97, LT: 0.99 },
  suv: { EE: 1.05, LV: 0.98, LT: 0.97 },
  premium: { EE: 1.05, LV: 0.99, LT: 0.96 },
  ev: { EE: 1.02, LV: 0.99, LT: 0.99 },
  old_diesel: { EE: 1.04, LV: 0.99, LT: 0.94 },
};

const PREMIUM_BRANDS = ['bmw', 'mercedes-benz', 'mercedes', 'audi', 'porsche', 'lexus', 'tesla', 'jaguar', 'land rover', 'volvo', 'alfa romeo'];

const norm = (v) => String(v ?? '').trim().toLowerCase();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function segmentOf(car) {
  if (norm(car.fuel_type) === 'electric') return 'ev';
  if (norm(car.fuel_type) === 'diesel' && car.year && Number(car.year) < 2015) return 'old_diesel';
  if (PREMIUM_BRANDS.includes(norm(car.brand))) return 'premium';
  if (['suv', 'crossover'].includes(norm(car.body_type))) return 'suv';
  return 'economy';
}

function referenceFor(car) {
  const brand = norm(car.brand) === 'mercedes' ? 'mercedes-benz' : norm(car.brand);
  const model = norm(car.model);
  const words = model.split(/\s+/);
  return REFERENCE[`${brand}|${words.slice(0, 2).join(' ')}`]
    || REFERENCE[`${brand}|${words[0]}`]
    // "320d" -> "3", "X3 xDrive" -> "x3", "C200" -> "c"
    || REFERENCE[`${brand}|${(words[0] || '').replace(/\d{2,3}[a-z]*$/, '')}`]
    || null;
}

/** Typical Baltic asking price for this car (age + mileage adjusted), or null when the model is not in the table. */
export function referencePrice(car) {
  const ref = referenceFor(car);
  const year = Number(car.year);
  if (!ref || !year) return null;
  const [refYear, refPrice] = ref;
  let price = refPrice * Math.pow(1.08, clamp(year - refYear, -10, 6)); // ~8% per year of age
  const mileage = Number(car.mileage);
  if (Number.isFinite(mileage) && mileage > 0) {
    const expected = Math.max(1, NOW_YEAR - year) * KM_PER_YEAR;
    price *= Math.pow(1.02, clamp((expected - mileage) / 10000, -10, 6)); // ±2% per 10 000 km vs typical
  }
  if (['hybrid', 'plug_in_hybrid', 'plugin_hybrid'].includes(norm(car.fuel_type))) price *= 1.06;
  return Math.round(price / 100) * 100;
}

const CITY_COUNTRY = [
  [/tallinn|таллин|tartu|тарту|pärnu|narva|нарва|harju|viimsi|estonia|eesti|эстон/i, 'EE'],
  [/riga|rīga|рига|daugavpils|даугавпилс|jūrmala|юрмала|liepāja|latvia|latvija|латви/i, 'LV'],
  [/vilnius|вильнюс|kaunas|каунас|klaipėda|klaipeda|клайпед|lithuania|lietuva|литв/i, 'LT'],
];

/** Country of the listing: explicit country field first, then the city name. */
export function sellerCountryOf(car) {
  const c = String(car.country ?? '').trim().toUpperCase();
  if (['EE', 'LV', 'LT'].includes(c)) return c;
  const text = `${car.country ?? ''} ${car.location ?? ''}`;
  for (const [re, code] of CITY_COUNTRY) if (re.test(text)) return code;
  return null;
}
