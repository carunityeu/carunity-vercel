import React from 'react';
import { useTranslation } from 'react-i18next';
import { LISTING_PLANS } from '@/components/listings/create/constants';

const eur = (v) => `${v.toFixed(2)}€`;

/** Private plans side by side: the same features, the 90-day plan adds a free 3-day Boost. */
export default function PrivatePlanComparison() {
  const { t } = useTranslation();
  const days = (n) => t('listing.cr_days', { count: n });
  const per30 = (p) => eur(p.price / (p.days / 30));
  const yes = '✓';
  const rows = [
    [t('priceRef.cmp_term', 'Срок размещения'), LISTING_PLANS.map((p) => days(p.days))],
    [t('priceRef.cmp_price', 'Цена'), LISTING_PLANS.map((p) => `${eur(p.price)} ${t('priceRef.plus_vat', '+ НДС')}`)],
    [t('priceRef.cmp_per30', 'Цена за 30 дней'), LISTING_PLANS.map(per30)],
    [t('priceRef.cmp_payment', 'Оплата'), LISTING_PLANS.map(() => t('priceRef.one_off', 'Разовый платёж'))],
    [t('priceRef.cmp_countries', 'Публикация в 3 страны'), LISTING_PLANS.map(() => yes)],
    [t('priceRef.cmp_chat', 'Чат с покупателями'), LISTING_PLANS.map(() => yes)],
    [t('priceRef.cmp_offers', 'Предложения цены от покупателей'), LISTING_PLANS.map(() => yes)],
    [t('priceRef.cmp_valuation', 'Бесплатная оценка автомобиля'), LISTING_PLANS.map(() => yes)],
    [t('priceRef.cmp_commission', 'Без комиссий с продажи'), LISTING_PLANS.map(() => yes)],
    [t('priceRef.cmp_boost', 'Boost 3 дня в подарок'), LISTING_PLANS.map((p) => (p.days >= 90 ? yes : '–'))],
  ];
  return <div className="pr-table-wrap pr-table-narrow" tabIndex={0} role="region" aria-label={t('priceRef.placement')}><table className="pr-table">
    <thead><tr><th>{t('priceRef.tableLabels', { returnObjects: true })[0]}</th>{LISTING_PLANS.map((p) => <th key={p.id}>{days(p.days)}</th>)}</tr></thead>
    <tbody>{rows.map(([label, values], i) => <tr key={label}><th scope="row">{label}</th>{values.map((v, j) => (
      <td key={j} className={v === yes || (i === 2 && j === 1) ? 'pr-positive' : ''}>{v}</td>
    ))}</tr>)}</tbody>
  </table></div>;
}
