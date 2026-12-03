import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Crown, GitCompareArrows, LayoutList } from 'lucide-react';
import { getCarDetailsPath } from '@/lib/shortIdUtils';
import { formatNumber, formatPrice } from '@/utils/format';
import { carIcons } from '@/lib/specIcons';
import { isElectricFuel, isHybridFuel } from '@/lib/fuelBadge';
import { cn } from '@/lib/utils';
import { useCompare } from '@/components/compare/CompareContext';
import PriceRatingBadge from '@/components/cars/PriceRatingBadge';
import FavoriteButton from '@/components/cars/FavoriteButton';
import PhotoScrubber from '@/components/cars/PhotoScrubber';
import { hasEnergyValue } from '@/components/cars/TransmissionOrEnergy';

// Pills sit on the page background, one tone lighter (the tile itself has no background)
// Phones (two tiles per row): smaller pills that still read well; from sm: the regular size
const PILL = 'inline-flex h-7 items-center gap-[3px] rounded-md bg-surface px-[4px] text-[13px] tracking-[-0.02em] leading-none text-ink sm:h-8 sm:gap-1.5 sm:rounded-lg sm:px-2.5 sm:text-sm';
// Electric and hybrid icons: the site's bolt and plug, recolored #91BAFF (public/icons); ?v=2 skips the cached old colour
const BOLT = '/icons/fuel-electric.png?v=2';
const PLUG = '/icons/fuel-plug.png?v=2';
const icon = (src, extra = 'invert') => <img src={src} alt="" className={cn('h-[13px] w-[13px] flex-shrink-0 sm:h-4 sm:w-4', extra)} />;
// Photo buttons: shown on hover with a mouse, always visible on touch screens (design code §7)
// Phones: the buttons sit next to the price instead (they covered the small photo)
const ACTIONS = 'absolute right-2.5 top-2.5 z-10 hidden gap-1.5 sm:flex [@media(hover:hover)]:invisible [@media(hover:hover)]:group-hover:visible [@media(hover:hover)]:group-focus-within:visible';

/** Paid placement: a small crown (Top Spot) or rocket (Boost) on the photo; the name shows on hover / tap. */
function PaidMark({ car, promotion }) {
  const { t } = useTranslation();
  const kind = promotion || (car.is_premium ? 'top_spot' : null);
  if (!kind) return null;
  const label = kind === 'top_spot' ? t('ads.top_spot_hint', 'Top Spot') : t('ads.boost_mark', 'Top Catalog');
  const Icon = kind === 'top_spot' ? Crown : LayoutList; // 'boost' is sold as Top Catalog
  return (
    <span title={label} aria-label={label} role="img"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
      className={`group/mark absolute left-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 backdrop-blur-sm sm:left-2.5 sm:top-2.5 sm:h-8 sm:w-8 ${kind === 'top_spot' ? 'text-emerald-400' : 'text-amber-300'}`}>
      <Icon className="h-3 w-3 sm:h-4 sm:w-4" />
      <span className="pointer-events-none absolute left-0 top-full mt-1.5 hidden whitespace-nowrap rounded-md bg-page px-2 py-1 text-xs font-semibold text-ink shadow-lg group-hover/mark:block group-active/mark:block">{label}</span>
    </span>
  );
}

function CompareButton({ car, plain = false }) {
  const { t } = useTranslation();
  const { addCar, removeCar, isInCompare } = useCompare();
  const on = isInCompare(car.id);
  const label = on ? t('compare.remove') : t('compare.add_to_compare');
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={on}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); on ? removeCar(car.id) : addCar(car); }}
      className={plain
        ? cn('flex h-8 w-8 items-center justify-center rounded-full', on ? 'text-brand-text' : 'text-ink-2')
        : cn('flex h-9 w-9 items-center justify-center rounded-full bg-black/50 backdrop-blur-sm', on ? 'text-emerald-300' : 'text-white')}>
      <GitCompareArrows className="h-[18px] w-[18px]" />
    </button>
  );
}

/**
 * Listing tile in the mobile.de style: photo with quick browsing (max 5), compare and save buttons,
 * name + year, trim, price with the price-rating bar, spec pills with the site's icons.
 * `compact` (recently viewed and other short rows): photo with the same buttons, name + year and price only.
 */
export default function ListingTile({ car, rating, promotion, compact = false, hidePaidMark = false }) {
  const { t } = useTranslation();
  const kw = car.engine_power ? Math.round(car.engine_power * 0.7355) : null;

  if (compact) {
    return (
      <Link to={getCarDetailsPath(car)} className="group flex h-full flex-col">
        <PhotoScrubber car={car} alt={`${car.brand} ${car.model}`} className="aspect-[4/3] rounded-xl">
          <div className={ACTIONS}>
            <CompareButton car={car} />
            <FavoriteButton carId={car.id} className="static" />
          </div>
        </PhotoScrubber>
        <h3 className="mt-2.5 flex items-baseline gap-1.5 text-[15px] font-bold leading-tight text-ink" title={`${car.brand} ${car.model}`}>
          <span className="truncate">{car.brand} {car.model}</span>
          {car.year && <span className="flex-shrink-0 text-xs font-medium text-ink-3">{car.year}</span>}
        </h3>
        <span className="mt-1.5 whitespace-nowrap text-lg font-bold leading-none text-ink">{formatPrice(car.price)}</span>
      </Link>
    );
  }

  return (
    <Link to={getCarDetailsPath(car)} className="group flex h-full flex-col">
      <PhotoScrubber car={car} alt={`${car.brand} ${car.model}`} className="aspect-[4/3] rounded-xl">
        {!hidePaidMark && <PaidMark car={car} promotion={promotion} />}
        <div className={ACTIONS}>
          <CompareButton car={car} />
          <FavoriteButton carId={car.id} className="static" />
        </div>
      </PhotoScrubber>

      <h3 className="mt-2 flex items-baseline gap-1.5 text-[15px] font-bold leading-tight text-ink sm:mt-3 sm:gap-2 sm:text-lg" title={`${car.brand} ${car.model}`}>
        <span className="truncate">{car.brand} {car.model}</span>
        {car.year && <span className="flex-shrink-0 text-xs font-medium text-ink-3 sm:text-sm">{car.year}</span>}
      </h3>
      {/* The trim line is always there (empty when missing), so neighbouring tiles keep their rows aligned */}
      <p className="truncate text-xs leading-5 text-ink-3 sm:mt-0.5 sm:text-sm">{car.trim_level || '\u00a0'}</p>

      {/* Phones: price on its own line, the rating always right below it (same level in every tile),
          save / compare next to the price. From sm: price and rating side by side. */}
      <div className="mt-1 flex items-center gap-x-3 sm:mt-2 sm:flex-wrap">
        <span className="whitespace-nowrap text-lg font-bold leading-none text-ink sm:text-2xl">{formatPrice(car.price)}</span>
        <PriceRatingBadge score={rating?.score} size="lg" placeholder className="hidden sm:flex" />
        <span className="ml-auto flex flex-shrink-0 items-center sm:hidden">
          <CompareButton car={car} plain />
          <FavoriteButton carId={car.id} className="static h-8 w-8 bg-transparent text-ink-2 backdrop-blur-none aria-pressed:text-red-500" />
        </span>
      </div>
      <PriceRatingBadge score={rating?.score} size="lg" placeholder className="mt-0.5 sm:hidden" />

      <div className="mt-2 flex flex-wrap gap-[3px] sm:mt-3 sm:gap-2">
        {car.fuel_type && (
          <span className={PILL}>
            {isElectricFuel(car.fuel_type) ? icon(BOLT, 'fuel-accent')
              : isHybridFuel(car.fuel_type) ? icon(PLUG, 'fuel-accent')
                : icon(carIcons.fuel)}
            {t('fuel_types.' + car.fuel_type, car.fuel_type)}
          </span>
        )}
        {kw && <span className={PILL}>{icon(carIcons.speed)}{kw} {t('car.kw')}<span className="hidden sm:inline">&nbsp;({car.engine_power} {t('car.hp', 'л.с.')})</span></span>}
        {/* Electric cars show consumption instead of the gearbox, in the same pill as the rest */}
        {hasEnergyValue(car)
          ? <span className={PILL}>{icon(PLUG, 'fuel-accent')}{car.energy_consumption} {t('car.kwh_100km', 'kWh/100 km')}</span>
          : car.transmission && <span className={PILL}>{icon(carIcons.transmission)}{t('transmission_types.' + car.transmission, car.transmission)}</span>}
        {car.mileage != null && <span className={PILL}>{icon(carIcons.mileage)}{formatNumber(car.mileage)} {t('car.km')}</span>}
      </div>
    </Link>
  );
}
