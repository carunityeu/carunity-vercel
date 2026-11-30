import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import PricingStage from '@/components/pricing/reference/PricingStage';
import PrivateListingPlan from '@/components/pricing/reference/PrivateListingPlan';
import DealerSubscriptionPlans from '@/components/pricing/reference/DealerSubscriptionPlans';
import '@/components/pricing/reference/pricingReference.css';
export default function PricingReferencePage({ dealer = false }) {
  const { t } = useTranslation();
  return <div className="pr-page"><div className="pr-shell">
    <nav className="pr-breadcrumb" aria-label={t('pricing.page_title')}><Link to="/">{t('breadcrumb.home')}</Link><span>›</span><Link to="/DealerPricing">{t('pricing.page_title')}</Link></nav>
    <header className="pr-header">
      <h1>{t('pricing.page_title')}</h1>
      <p>{dealer ? t('priceRef.dealerIntro') : t('priceRef.private_intro', 'Платите только за размещение — без комиссий с продажи.')}</p>
      {/* Private sellers / dealerships: both price lists are one click apart */}
      <div className="pr-audience" role="tablist" aria-label={t('pricing.page_title')}>
        <Link to="/PrivatePricing" role="tab" aria-selected={!dealer}>{t('priceRef.for_private', 'Частным лицам')}</Link>
        <Link to="/DealershipPricing" role="tab" aria-selected={dealer}>{t('priceRef.for_dealers', 'Автосалонам')}</Link>
      </div>
    </header>
    <PricingStage id="pricing-plans" title={t(dealer ? 'priceRef.dealerPlan' : 'priceRef.placement')} hint={dealer ? t('priceRef.dealerPlanHint') : t('priceRef.placement_hint', 'Выберите срок: 30 или 90 дней. Всё остальное уже включено.')}>
      {dealer ? <DealerSubscriptionPlans /> : <PrivateListingPlan />}
    </PricingStage>
    <p className="pr-hint">{t('priceRef.promoMoved', 'Boost, Top Spot и реклама в соцсетях —')} <Link to="/Advertising?tab=promotion">{t('priceRef.promoMovedLink', 'в разделе «Реклама»')}</Link></p>
    {dealer && <footer className="pr-dealer-cta"><Link className="pr-button" to="/DealerRegister?apply=1">{t('priceRef.register')} ›</Link></footer>}
  </div></div>;
}