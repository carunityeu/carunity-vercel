import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Rocket } from 'lucide-react';

/** "Want to sell faster?" — leads to Boost, Top Spot and social ads in the Advertising section. */
export default function PromoBanner({ narrow = false }) {
  const { t } = useTranslation();
  return <section className={`pr-promo-banner ${narrow ? "pr-promo-narrow" : ""}`}>
    <span className="pr-promo-icon" aria-hidden="true"><Rocket /></span>
    <div className="pr-promo-text">
      <h2>{t('priceRef.promo_title', 'Хотите продать быстрее?')}</h2>
      <p>{t('priceRef.promo_text', 'Поднимите объявление в поиске с Boost, покажите его на главной с Top Spot или запустите рекламу в Facebook и Instagram.')}</p>
    </div>
    <Link className="pr-button" to="/Advertising?tab=promotion">{t('priceRef.promo_cta', 'Выбрать продвижение')} ›</Link>
  </section>;
}
