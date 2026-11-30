import React from 'react';
import { useTranslation } from 'react-i18next';
export default function PricingStage({ title, hint, children, id, label }) {
  const { t } = useTranslation();
  return <section id={id} className="pr-stage">
    {label && <p className="pr-eyebrow">{t(`priceRef.${label}`)}</p>}
    <h2>{title}</h2><p className="pr-hint">{hint}</p>{children}
  </section>;
}