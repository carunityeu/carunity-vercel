import React from 'react';
import { useTranslation } from 'react-i18next';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

/**
 * Before paying for a digital service: the buyer asks to start it right away (EU withdrawal right),
 * with a link to the Terms. Pay buttons stay blocked until it is ticked.
 */
export default function PaymentConsent({ checked, onChange, highlight = false, className }) {
  const { t } = useTranslation();
  return (
    <label className={cn('flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-sm leading-relaxed text-ink-2',
      highlight && !checked ? 'border-red-400/60 bg-red-500/10' : 'border-line bg-raised', className)}>
      <Checkbox checked={checked} onCheckedChange={(v) => onChange(v === true)} className="mt-0.5 shrink-0" />
      <span>
        {t('payment.consent_before', 'Я принимаю')}{' '}
        <a href="/Terms" target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="text-brand-text underline underline-offset-2">{t('payment.consent_terms', 'Условия использования')}</a>{' '}
        {t('payment.consent_after', 'и прошу начать оказание услуги сразу. Понимаю, что при отказе в течение 14 дней оплачу уже использованные дни, а после полного оказания услуги право на отказ утрачивается.')}
      </span>
    </label>
  );
}
