import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

// Two placements of a listing (the old Boost is sold as Top Catalog, same day options and checkout items):
//   Top Spot    — one of the 4 places in "Top listings" on the home page (also in Top Catalog)
//   Top Catalog — in the list that opens with "All" in "Top listings"
const IMAGES = { top: '/promo/top-spot-home.jpg', catalog: '/promo/top-catalog.jpg' };
const CATALOG_OFFERS = [[1, 1.99], [3, 4.99], [7, 9.99], [14, 17.99], [30, 29.99]];

export default function PromotionOffer({ top = false, dealer = false }) {
  const { t } = useTranslation();
  const name = top ? 'Top Spot' : 'Top Catalog';
  const href = dealer ? '/DealerDashboard?tab=cars' : '/Dashboard?tab=listings';
  const features = t(top ? 'promo.ts_features' : 'promo.tc_features', { returnObjects: true });
  const days = (n) => t(n === 1 ? 'pricing.day_one' : n === 3 ? 'pricing.day_few' : 'pricing.day_many');
  return <article className={`pr-promotion ${top ? 'pr-reverse' : ''}`}>
    <div className="pr-monitor"><img src={top ? IMAGES.top : IMAGES.catalog} alt={name} loading="lazy" /></div>
    <div className="pr-promotion-copy">
      <span className="pr-purple-note">{t(top ? 'promo.ts_badge' : 'promo.tc_badge')}</span>
      <div className="pr-offer-heading"><h3>{name}</h3><div>
        {!top && <small>{t('pricing.from_word')} </small>}<strong>{top ? '59.99€' : '1.99€'}</strong>
        {top && <small> / 7 {days(7)}</small>}
      </div></div>
      <p className="pr-offer-text">{t(top ? 'promo.ts_text' : 'promo.tc_text')}</p>
      {Array.isArray(features) && <ul className="pr-checks">{features.map((text) => <li key={text}>{text}</li>)}</ul>}
      {top
        ? <span className="pr-limited">{t('promo.ts_limited', 'Мест всего 4: показ по очереди среди купивших')}</span>
        : <div className="pr-boost-options">{CATALOG_OFFERS.map(([n, price]) => <Link to={href} key={n} className={n === 7 ? 'pr-selected' : ''}><span>{n} {days(n)}</span><small>{price.toFixed(2)}€</small></Link>)}</div>}
      <p className="pr-how"><strong>{t('priceRef.how')}</strong> {t(dealer ? 'priceRef.pathDealer' : 'priceRef.path')} <Link to={href}>{name}</Link></p>
    </div>
  </article>;
}
