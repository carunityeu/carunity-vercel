import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import AdvertisingPanel from '@/components/advertising/AdvertisingPanel';
import PromotionOffer from '@/components/pricing/reference/PromotionOffer';
import SocialAdPackages from '@/components/pricing/reference/SocialAdPackages';
import '@/components/pricing/reference/pricingReference.css';

// Everything paid that is not a listing plan: banners, targeted ads, and promotion of a listing
// (Top Spot, Top Catalog, Meta ads — moved here from the pricing page). ?tab=promotion opens that tab.
const SECTIONS = ['promotion', 'formats', 'targeting'];

export default function Advertising() {
  const { t } = useTranslation();
  const [section, setSection] = useState(() => {
    const tab = new URLSearchParams(window.location.search).get('tab');
    return SECTIONS.includes(tab) ? tab : 'promotion';
  });
  const label = (id) => (id === 'promotion' ? t('advertising_info.tile_promotion_title', 'Продвижение объявлений') : t(`advertising_info.tile_${id}_title`));
  return (
    <div className="min-h-screen bg-background pt-12 text-foreground sm:pt-0">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <header className="mb-7 max-w-3xl">
          <h1 className="text-2xl font-semibold sm:text-3xl">{t('advertising_info.hero_title')}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{t('advertising_info.hero_desc')}</p>
        </header>
        <div role="tablist" aria-label={t('advertising_info.hero_title')} className="mb-5 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
          {SECTIONS.map(id => (
            <button key={id} id={`advertising-tab-${id}`} type="button" role="tab" aria-selected={section === id} aria-controls="advertising-panel" onClick={() => setSection(id)} className={`min-h-11 rounded-lg border px-3 py-3 text-left text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4 ${section === id ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-ink-2 hover:text-ink'}`}>
              {label(id)}
            </button>
          ))}
        </div>
        {section === 'promotion' ? (
          <section id="advertising-panel" role="tabpanel" aria-labelledby="advertising-tab-promotion" className="space-y-10">
            <div>
              <h2 className="text-xl font-semibold sm:text-2xl">{t('priceRef.promotion')}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t('priceRef.promoHint')}</p>
              <div className="pr-promotion-list mt-5"><PromotionOffer top /><PromotionOffer /></div>
            </div>
            <div>
              <h2 className="text-xl font-semibold sm:text-2xl">{t('priceRef.social')}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t('priceRef.socialHint')}</p>
              <div className="mt-5"><SocialAdPackages /></div>
            </div>
          </section>
        ) : <AdvertisingPanel section={section} />}
      </div>
    </div>
  );
}
