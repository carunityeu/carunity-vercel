import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { adLabel } from './AdBanner';

/** Our own slide while no advertiser has booked the slot: offers the place to advertisers. */
function HouseSlide({ lang }) {
  const { t } = useTranslation();
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-3 bg-[#0e3b2c] px-6 text-center text-white">
      <span className="absolute left-3 top-3 rounded bg-black/30 px-2 py-0.5 text-[10px] uppercase tracking-widest text-white/80">{adLabel(lang)}</span>
      <p className="text-xl font-bold sm:text-3xl">{t('ads.house_title', 'Здесь может быть ваша реклама')}</p>
      <p className="max-w-md text-sm text-white/75 sm:text-base">{t('ads.house_text', 'Покажите свой бизнес покупателям автомобилей в Эстонии, Латвии и Литве.')}</p>
      <Link to="/Advertising?tab=formats" className="mt-1 inline-flex h-10 items-center rounded-xl bg-emerald-500 px-5 text-sm font-semibold text-white hover:bg-emerald-600">
        {t('ads.house_cta', 'Разместить рекламу')}
      </Link>
    </div>
  );
}

// Рекламный слайд галереи фото объявления — «последнее фото = реклама».
// Изображение и ссылка задаются в админке (слот listing-gallery-slide).
export default function AdSlideGallery({ ad, lang = 'ru' }) {
  if (!ad?.image) return <HouseSlide lang={lang} />;

  const link = ad.link && ad.link !== '#' ? ad.link : '';
  const external = /^https?:\/\//i.test(link);
  const Wrapper = link ? 'a' : 'div';
  const wrapperProps = link
    ? { href: link, ...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {}) }
    : {};

  return (
    <Wrapper {...wrapperProps} className="block w-full h-full relative overflow-hidden select-none">
      <img
        src={ad.image}
        alt={ad.alt || 'Advertisement'}
        className="absolute inset-0 w-full h-full object-cover"
        loading="lazy"
      />
      <div className="absolute top-3 left-3 z-10">
        <span className="text-[10px] text-white/80 uppercase tracking-widest bg-black/40 px-2 py-0.5 rounded">
          {adLabel(lang)}
        </span>
      </div>
    </Wrapper>
  );
}