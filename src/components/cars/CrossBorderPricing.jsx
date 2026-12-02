import React from 'react';
import { useTranslation } from 'react-i18next';
import CollapsibleCard from '@/components/car-details/CollapsibleCard';
import { Info } from 'lucide-react';
import CountryPriceScale from '@/components/cars/CountryPriceScale';
import countryPriceLabels from '@/lib/countryPriceLabels';
import { COUNTRY_INDEX, referencePrice, segmentOf, sellerCountryOf } from '@/lib/marketPrices';
import '@/components/cars/countryPricing.css';
import { ApproxTag } from '@/components/ds';

const COUNTRIES = [
  { code: 'EE', key: 'countries.ee', fallback: 'Эстония' },
  { code: 'LV', key: 'countries.lv', fallback: 'Латвия' },
  { code: 'LT', key: 'countries.lt', fallback: 'Литва' }
];

// "Prices by country": the typical price of this car in each Baltic country.
// Known models: reference market price (lib/marketPrices.js) × country index.
// Other models: the listing price moved to the Baltic level from the seller's country.
export default function CrossBorderPricing({ car }) {
  const { t, i18n } = useTranslation();
  const l = countryPriceLabels(i18n.resolvedLanguage || i18n.language);
  const index = COUNTRY_INDEX[segmentOf(car)];
  const price = Number(car.price) || 0;
  const seller = sellerCountryOf(car);
  const reference = referencePrice(car);
  const baltic = reference || (seller ? price / index[seller] : price);
  const prices = COUNTRIES.map(c => ({ ...c, name: t(c.key, c.fallback), price: Math.round(baltic * index[c.code] / 10) * 10 }));
  const average = prices.reduce((sum, p) => sum + p.price, 0) / 3;
  // The verdict compares with the Baltic average (the cards below show each country)
  const difference = average ? (price / average - 1) * 100 : 0;
  const score = Math.round(Math.max(10, Math.min(99, 80 - difference * 3)));
  const format = value => `${new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 0 }).format(value)} €`;
  return (
    <div className="country-pricing">
      <CollapsibleCard title={<>{t('pricing.cross_border_title', 'Цены по странам')}<span className="country-market">{l[0]}</span><ApproxTag className="ml-2 align-middle" /></>}>
        <div className="country-verdict">
          <div className="country-score"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" strokeDasharray={`${score * 1.57} 157`} /></svg>{score}</div>
          <div><h3>{l[difference > 5 ? 3 : difference < -5 ? 2 : 1]}</h3><p>{l[4]} — <b>{format(average)}</b>. {l[difference >= 0 ? 5 : 6]} {l[7]} <b>{Math.abs(difference).toLocaleString(i18n.language, { maximumFractionDigits: 1 })}%</b>.</p></div>
        </div>
        <CountryPriceScale prices={prices} price={price} format={format} labels={l} />
        <div className="country-price-grid">{prices.map(p => {
          const delta = p.price - price;
          return <div key={p.code} className={`country-price-card country-price-card-${p.code}`}>
            <div className="country-price-heading"><span>{p.name}</span>{p.code === seller ? <span className="country-seller">{l[11]}</span> : <span className="country-price-code">{p.code}</span>}</div>
            <strong className="country-price-value">{format(p.price)}</strong>
            <span className={`country-price-diff ${delta < 0 ? 'good' : delta > 0 ? 'costly' : ''}`}>{delta ? `${delta < 0 ? '↓' : '↑'} ${l[delta < 0 ? 12 : 13]} ${format(Math.abs(delta))}` : l[14]}</span>
          </div>;
        })}</div>
        <p className="country-price-note"><Info size={13} /><span>{reference ? l[16] : l[15]}</span></p>
      </CollapsibleCard>
    </div>
  );
}
