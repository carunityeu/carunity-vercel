import React from 'react';
import { ArrowRight, Bike, Bus, Car, Caravan, Ship, Tractor, Truck } from 'lucide-react';

// Trailer has no lucide icon: same 2px line style as the rest
const Trailer = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="7" width="15" height="8" rx="1" /><path d="M17 13h5" /><circle cx="8" cy="17" r="2" /><path d="M10 17h2" />
  </svg>
);

const TYPES = [
  ['car', Car], ['motorcycle', Bike], ['bus', Bus], ['special', Tractor],
  ['truck', Truck], ['boat', Ship], ['motorhome', Caravan], ['trailer', Trailer],
];

/** Vehicle type picker on the first step of "Post a listing": icon in a circle, name and arrow. */
export default function ListingVehicleBar({ value, onChange, t }) {
  return <div className="lc-vehicle-tiles" role="group" aria-label={t('listing.cr_vehicle_type')}>
    {TYPES.map(([key, Icon]) => {
      const soon = key !== 'car';
      return <button key={key} type="button" disabled={soon} aria-pressed={value === key} onClick={() => onChange(key)}>
        <span className="lc-vehicle-icon" aria-hidden="true"><Icon /></span>
        <span className="lc-vehicle-label">{t('listing.cr_vehicle_' + key)}</span>
        {soon
          ? <span className="lc-vehicle-soon">{t('listing.soon', 'Скоро')}</span>
          : <span className="lc-vehicle-arrow" aria-hidden="true"><ArrowRight /></span>}
      </button>;
    })}
  </div>;
}
