import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { auth } from '@/api/auth';
import { startCheckout } from '@/lib/stripeCheckout';
import DealerPlanComparison from '@/components/pricing/reference/DealerPlanComparison';

const PLAN_IDS = ['starter', 'pro', 'premium'];

export default function DealerSubscriptionPlans() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [yearly, setYearly] = useState(true);
  const [busyPlan, setBusyPlan] = useState(null);
  const descriptions = t('priceRef.planDescriptions', { returnObjects: true });
  const limits = t('priceRef.carLimits', { returnObjects: true });
  // [name, monthly price, yearly price per month (exact, with cents), yearly discount %]
  const plans = [['STARTER', 59, 53.10, 10], ['PRO', 119, 101.15, 15], ['PREMIUM', 159, 127.20, 20]];

  const choosePlan = async (planId) => {
    if (busyPlan) return;
    setBusyPlan(planId);
    try {
      const isAuthed = await auth.isAuthenticated();
      if (!isAuthed) { auth.redirectToLogin(); return; }
      const me = await auth.me();
      if (!me?.dealer_id) { navigate('/DealerRegister?apply=1'); return; }
      await startCheckout({ planId, billing: yearly ? 'yearly' : 'monthly' });
    } catch (err) {
      const key = err?.message === 'popup_blocked' ? 'payment.popup_blocked'
        : err?.message === 'dealer_profile_required' ? 'payment.dealer_only'
          : 'payment.failed';
      toast.error(t(key));
    } finally {
      setBusyPlan(null);
    }
  };

  return <>
    {/* Billing period: a switch, so it does not look like the audience tabs above */}
    <div className="pr-period" aria-label={t('priceRef.dealerPlan')}>
      <button type="button" className={!yearly ? 'is-on' : ''} onClick={() => setYearly(false)}>{t('priceRef.monthly')}</button>
      <button type="button" role="switch" aria-checked={yearly} aria-label={t('priceRef.yearly')} className="pr-period-switch" onClick={() => setYearly((v) => !v)}><span /></button>
      <button type="button" className={yearly ? 'is-on' : ''} onClick={() => setYearly(true)}>{t('priceRef.yearly')}</button>
      <span className="pr-period-badge">{t('priceRef.save_upto', { pct: Math.max(...plans.map((p) => p[3])), defaultValue: 'до −{{pct}}%' })}</span>
    </div>
    <div className="pr-plan-grid">{plans.map(([name, monthly, annual, pct], i) => <article key={name} className={`pr-plan ${i === 1 ? 'pr-popular' : ''}`}>
      {i === 1 && <span className="pr-popular-label">{t('priceRef.best')}</span>}
      <h3>{name}</h3><p className="pr-plan-description">{descriptions[i]}</p>
      <p className="pr-price"><span className="pr-price-value">{(yearly ? annual : monthly).toFixed(2)}€</span><small>/ {t('priceRef.month')} <span>{t('priceRef.plus_vat', '+ НДС')}</span></small></p>
      <p className="pr-plan-saving">{yearly && <><s>{monthly.toFixed(2)}€</s> −{pct}%</>}</p>
      <p className="pr-payment-type">{t(yearly ? 'priceRef.recurring_year' : 'priceRef.recurring_month')}</p>
      <p className="pr-limit">{limits[i]}</p>
      <button type="button" disabled={!!busyPlan} onClick={() => choosePlan(PLAN_IDS[i])} className={`pr-button ${i !== 1 ? 'pr-button-neutral' : ''}`}>
        {busyPlan === PLAN_IDS[i] ? t('payment.redirecting') : `${t('priceRef.choose')} ${name}`}
      </button>
    </article>)}</div><DealerPlanComparison />
  </>;
}