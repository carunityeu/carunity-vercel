import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CalendarClock, CreditCard, Loader2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { entities } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Card } from './ui';

// Same prices as the pricing page (DealerSubscriptionPlans): monthly, and per month when paid yearly
const PRICES = { starter: [59, 53.10], pro: [119, 101.15], premium: [159, 127.20] };
const NAMES = { starter: 'STARTER', pro: 'PRO', premium: 'PREMIUM' };
const eur = (v, lang) => new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 }).format(v);

/** "Subscription": current plan, next charge date, auto-renewal switch and "Change plan". */
export default function Subscription({ dealer, onSaved }) {
  const { t, i18n } = useTranslation();
  const [confirmOff, setConfirmOff] = useState(false);
  const [saving, setSaving] = useState(false);
  const lang = i18n.resolvedLanguage || i18n.language;
  const plan = PRICES[dealer.subscription_type] ? dealer.subscription_type : 'starter';
  const yearly = dealer.subscription_period === 'year';
  const until = dealer.subscription_until ? new Date(dealer.subscription_until) : null;
  const active = until && until > new Date();
  const autoRenew = dealer.auto_renew !== false;
  const date = until?.toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' });
  const perMonth = PRICES[plan][yearly ? 1 : 0];
  const charge = yearly ? Math.round(perMonth * 12 * 100) / 100 : perMonth;

  const setAutoRenew = async (value) => {
    setSaving(true);
    try {
      const updated = await entities.Dealer.update(dealer.id, { auto_renew: value });
      onSaved?.({ ...dealer, ...(updated || {}), auto_renew: value });
      toast.success(value ? t('sub.renew_on_done', 'Автопродление включено') : t('sub.renew_off_done', 'Автопродление отключено'));
    } catch (e) {
      toast.error(e?.message || t('common.error', 'Ошибка'));
    } finally {
      setSaving(false); setConfirmOff(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card title={t('sub.current', 'Текущий тариф')}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-2xl font-bold text-ink">{NAMES[plan]}</p>
            <p className="mt-1 text-sm text-ink-2">
              {eur(perMonth, lang)} / {t('sub.month', 'мес.')} + {t('sub.vat', 'НДС')}
              {' · '}{yearly ? t('sub.billed_yearly', 'оплата за год') : t('sub.billed_monthly', 'оплата помесячно')}
            </p>
            <span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${active ? 'bg-brand/10 text-brand-text' : 'bg-red-500/10 text-red-600'}`}>
              {active ? t('sub.active', 'Активна') : t('sub.inactive', 'Не активна')}
            </span>
          </div>
          <Button asChild variant="outline" className="border-line bg-raised text-ink hover:bg-raised">
            <Link to="/DealershipPricing">{t('sub.change_plan', 'Сменить тариф')}</Link>
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-raised"><CalendarClock className="h-5 w-5 text-ink-2" /></span>
            <div>
              <p className="text-sm text-ink-3">{autoRenew ? t('sub.next_charge', 'Следующее списание') : t('sub.ends', 'Подписка закончится')}</p>
              <p className="mt-0.5 text-lg font-semibold text-ink">{date || '—'}</p>
              {autoRenew && date && <p className="mt-0.5 text-sm text-ink-2">{eur(charge, lang)} + {t('sub.vat', 'НДС')}</p>}
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-raised"><RefreshCw className="h-5 w-5 text-ink-2" /></span>
              <div>
                <p className="text-sm font-semibold text-ink">{t('sub.auto_renew', 'Автопродление')}</p>
                <p className="mt-0.5 text-sm text-ink-3">{autoRenew
                  ? t('sub.auto_on_hint', 'Тариф продлится автоматически в конце периода')
                  : t('sub.auto_off_hint', 'Тариф не продлится — после окончания срока объявления салона станут неактивны')}</p>
              </div>
            </div>
            <button type="button" role="switch" aria-checked={autoRenew} disabled={saving}
              aria-label={t('sub.auto_renew', 'Автопродление')}
              onClick={() => (autoRenew ? setConfirmOff(true) : setAutoRenew(true))}
              className={`relative mt-1 h-6 w-11 flex-shrink-0 rounded-full transition-colors ${autoRenew ? 'bg-brand' : 'bg-ink-3/40'}`}>
              {saving ? <Loader2 className="absolute left-3.5 top-1 h-4 w-4 animate-spin text-white" />
                : <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${autoRenew ? 'left-[22px]' : 'left-0.5'}`} />}
            </button>
          </div>
          {autoRenew && (
            <button type="button" onClick={() => setConfirmOff(true)} disabled={saving} className="mt-3 text-sm font-medium text-red-600 hover:underline">
              {t('sub.turn_off', 'Отключить автопродление')}
            </button>
          )}
        </Card>
      </div>

      <p className="flex items-center gap-2 text-xs text-ink-3"><CreditCard className="h-3.5 w-3.5" />{t('sub.invoice_hint', 'Счета и квитанции приходят на email салона после каждого списания.')}</p>

      <AlertDialog open={confirmOff} onOpenChange={setConfirmOff}>
        <AlertDialogContent className="border-line bg-surface text-ink">
          <AlertDialogHeader>
            <AlertDialogTitle>{t('sub.confirm_title', 'Отключить автопродление?')}</AlertDialogTitle>
            <AlertDialogDescription className="text-ink-2">
              {t('sub.confirm_text', 'Тариф будет действовать до {{date}}, после этого списаний не будет. Включить автопродление снова можно в любой момент.', { date: date || '—' })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-line bg-raised text-ink">{t('common.cancel', 'Отмена')}</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); setAutoRenew(false); }} className="bg-red-600 text-white hover:bg-red-700">
              {t('sub.turn_off', 'Отключить автопродление')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
