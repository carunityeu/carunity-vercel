import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LISTING_PLANS } from '@/components/listings/create/constants';

const eur = (v) => `${v.toFixed(2)}€`;

/** Private sellers: 30 or 90 days, one-off payment; the 90-day plan shows the saving against 3 × 30 days. */
export default function PrivateListingPlan() {
  const { t } = useTranslation();
  const features = t('priceRef.placeFeatures', { returnObjects: true });
  const base = LISTING_PLANS[0];
  return <>
    <div className="pr-plan-grid pr-plan-grid-2">
      {LISTING_PLANS.map((plan) => {
        const full = base.price * (plan.days / base.days);
        const saving = Math.round((1 - plan.price / full) * 100);
        const best = saving > 0;
        return <article key={plan.id} className={`pr-plan ${best ? 'pr-popular' : ''}`}>
          {best && <span className="pr-popular-label">{t('priceRef.best_value', 'Выгоднее')}</span>}
          <h3>{t('listing.cr_days', { count: plan.days })}</h3>
          <p className="pr-plan-description">{t(best ? 'priceRef.plan_90_desc' : 'priceRef.plan_30_desc')}</p>
          <p className="pr-price"><span className="pr-price-value">{eur(plan.price)}</span>
            <small>{t('priceRef.one_off', 'Разовый платёж')} <span>{t('priceRef.plus_vat', '+ НДС')}</span></small></p>
          <p className="pr-plan-saving">{best
            ? <><s>{eur(full)}</s> {t('priceRef.save_pct', { pct: saving, defaultValue: 'Выгода {{pct}}%' })}</>
            : t('priceRef.no_renewal', 'Без автопродления')}</p>
          <Link className={`pr-button ${best ? '' : 'pr-button-neutral'}`} to={`/CreateListing?plan=${plan.id}`}>
            {t('priceRef.post_for', { price: eur(plan.price), defaultValue: 'Разместить за {{price}}' })}
          </Link>
        </article>;
      })}
    </div>
    <div className="pr-included-card">
      <p className="pr-small-label">{t('priceRef.included')}</p>
      <ul className="pr-included">{features.map((text) => <li key={text}>{text}</li>)}</ul>
    </div>
  </>;
}
