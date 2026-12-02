import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Info } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const LABEL_KEYS = {
  5: 'car.price_rating.very_good',
  4: 'car.price_rating.good',
  3: 'car.price_rating.fair',
  2: 'car.price_rating.high',
  1: 'car.price_rating.overpriced'
};

// Tiles are links: the hint must not open the listing, so clicks stop here (also from the portal content)
const stop = (e) => { e.preventDefault(); e.stopPropagation(); };

/** "i" next to the rating label: the rating is an estimate from similar listings, not a guarantee. */
function RatingHint({ size }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const text = t('car.price_rating.disclaimer', 'Оценка по похожим объявлениям, не гарантия');
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={text} onClick={(e) => { stop(e); setOpen((v) => !v); }}
          className="-m-1 inline-flex flex-shrink-0 items-center justify-center rounded-full p-1 text-ink-3 hover:text-ink">
          <Info className={size === 'lg' ? 'h-3.5 w-3.5' : 'h-3 w-3'} />
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" onClick={stop} className="w-60 border-line bg-surface p-3 text-xs leading-relaxed text-ink-2">
        {text}
      </PopoverContent>
    </Popover>
  );
}

// size 'lg': wider bars and a readable label (listing tiles on the home page)
// placeholder: listing tiles keep the row when there is no rating — empty bars and "No data"
export default function PriceRatingBadge({ score, showLabel = true, className = '', size = 'sm', placeholder = false }) {
  const { t } = useTranslation();
  if (!score || !LABEL_KEYS[score]) {
    if (!placeholder) return null;
    return (
      <div className={`flex flex-col items-start gap-1 flex-shrink-0 ${className}`}>
        <div className="flex items-center gap-[3px]" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((i) => <span key={i} className={`${size === 'lg' ? 'h-1 w-3 sm:h-[5px] sm:w-[18px]' : 'h-[6px] w-2.5'} rounded-[2px] bg-ink-3/20`} />)}
        </div>
        {showLabel && <span className={`${size === 'lg' ? 'text-[11px] sm:text-sm' : 'text-[10px]'} leading-none text-ink-3`}>{t('car.price_rating.no_data', 'Нет данных')}</span>}
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-start gap-1 flex-shrink-0 ${className}`}>
      <div className="flex items-center gap-[3px]" title={t('car.price_rating.disclaimer', 'Оценка по похожим объявлениям, не гарантия')}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={`${size === 'lg' ? 'h-1 w-3 sm:h-[5px] sm:w-[18px]' : 'h-[6px] w-2.5 sm:h-[7px] sm:w-3.5'} rounded-[2px] ${i <= score ? 'bg-brand' : 'bg-ink-3/25'}`}
          />
        ))}
      </div>
      {showLabel && (
        <span className="flex items-center gap-1">
          <span className={`${size === 'lg' ? 'text-[11px] sm:text-sm' : 'text-[10px] sm:text-[11px]'} leading-none font-medium text-ink-2 whitespace-nowrap`}>
            {t(LABEL_KEYS[score])}
          </span>
          <RatingHint size={size} />
        </span>
      )}
    </div>
  );
}
