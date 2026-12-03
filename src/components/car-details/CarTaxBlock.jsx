import React from 'react';
import { useTranslation } from 'react-i18next';
import { ApproxTag } from '@/components/ds';
import { listingCarTax } from '@/lib/estonianCarTax';

const TAX_LABELS = {
  ru: { title: 'Автоналог', registration: 'Регистрационный сбор', annual: 'Годовой налог ({{year}})', note: 'Расчёт по данным объявления и законам Эстонии на {{year}} год. Регистрационный сбор платится один раз, если ещё не уплачен. NA: в объявлении не хватает данных (год, полная масса, CO₂ или мощность и масса).' },
  en: { title: 'Car tax', registration: 'Registration fee', annual: 'Annual tax ({{year}})', note: 'Calculated from the listing data under Estonian law for {{year}}. The registration fee is paid once, if not paid yet. NA: the listing lacks data (year, full mass, CO₂ or power and mass).' },
  et: { title: 'Mootorsõidukimaks', registration: 'Registreerimistasu', annual: 'Aastamaks ({{year}})', note: 'Arvutatud kuulutuse andmete ja Eesti {{year}}. aasta seaduste järgi. Registreerimistasu makstakse üks kord, kui see on veel tasumata. NA: kuulutuses on andmeid puudu (aasta, täismass, CO₂ või võimsus ja mass).' },
  lv: { title: 'Auto nodoklis', registration: 'Reģistrācijas maksa', annual: 'Gada nodoklis ({{year}})', note: 'Aprēķināts pēc sludinājuma datiem un Igaunijas likumiem {{year}}. gadam. Reģistrācijas maksu maksā vienreiz, ja tā vēl nav samaksāta. NA: sludinājumā trūkst datu (gads, pilna masa, CO₂ vai jauda un masa).' },
  lt: { title: 'Automobilio mokestis', registration: 'Registravimo mokestis', annual: 'Metinis mokestis ({{year}})', note: 'Apskaičiuota pagal skelbimo duomenis ir Estijos {{year}} m. įstatymus. Registravimo mokestis mokamas vieną kartą, jei dar nesumokėtas. NA: skelbime trūksta duomenų (metai, pilna masa, CO₂ arba galia ir masa).' },
};

/** Estonian registration fee and annual tax of the car, computed from the listing (lib/estonianCarTax.js). */
export default function CarTaxBlock({ car }) {
  const { i18n } = useTranslation();
  const lang = (i18n?.resolvedLanguage || i18n?.language || 'ru').slice(0, 2);
  const labels = TAX_LABELS[lang] || TAX_LABELS.ru;
  const year = new Date().getFullYear();
  const fill = (s) => s.replace(/\{\{year\}\}/g, year);
  const result = listingCarTax(car, year);
  const eur = (v) => new Intl.NumberFormat(lang === 'en' ? 'en-IE' : 'et-EE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 }).format(v);

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 md:p-6">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-ink md:mb-5">{labels.title}<ApproxTag /></h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        <div className="rounded-xl bg-page px-4 py-4 sm:px-5 sm:py-5">
          <p className="mb-2 text-xs font-medium text-ink-3 sm:text-sm">{labels.registration}</p>
          <p className="text-lg font-bold text-ink sm:text-xl">{result ? eur(result.registrationFee) : 'NA'}</p>
        </div>
        <div className="rounded-xl bg-page px-4 py-4 sm:px-5 sm:py-5">
          <p className="mb-2 text-xs font-medium text-ink-3 sm:text-sm">{fill(labels.annual)}</p>
          <p className="text-lg font-bold text-ink sm:text-xl">{result ? eur(result.annualTax) : 'NA'}</p>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-ink-3">{fill(labels.note)}</p>
    </section>
  );
}
