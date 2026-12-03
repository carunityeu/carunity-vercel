import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Flag, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/api/supabaseClient';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { NativeSelect } from '@/components/ds';

const REASONS = ['fraud', 'wrong_info', 'duplicate', 'sold', 'inappropriate', 'other'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FIELD = 'h-11 w-full rounded-xl border border-line bg-raised px-3.5 text-sm text-ink outline-none placeholder:text-ink-3 focus:border-brand/50';

/**
 * "Report" on every listing, for guests too: reason, name, email and a good-faith checkbox.
 * /api/report saves it and emails a "report received" receipt; signed-in users fall back to a direct insert.
 */
export default function ReportListing({ car, user, targetType = 'car', className }) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({ reason: '', name: '', email: '', description: '', goodFaith: false, website: '' });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const title = [car.brand, car.model, car.year].filter(Boolean).join(' ') || car.title || '';
  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: false })); };

  const openForm = () => {
    setForm((f) => ({ ...f, name: f.name || user?.full_name || '', email: f.email || user?.email || '' }));
    setDone(false); setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const bad = { reason: !form.reason, name: !form.name.trim(), email: !EMAIL_RE.test(form.email.trim()), goodFaith: !form.goodFaith };
    setErrors(bad);
    if (Object.values(bad).some(Boolean)) return;
    setSending(true);
    try {
      const r = await fetch('/api/report', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, name: form.name.trim(), email: form.email.trim(), targetType, targetId: car.id, title, lang: i18n.resolvedLanguage || i18n.language }),
      });
      if (!r.ok) {
        // Server function not configured (no service key): save the report straight to the database.
        // Guests may insert pending good-faith reports (policy public_report_insert); no receipt email then.
        const { error } = await supabase.from('reports').insert({
          reporter_email: form.email.trim().toLowerCase(), reporter_name: form.name.trim(), good_faith: true,
          created_by: user?.email || form.email.trim().toLowerCase(), target_type: targetType, target_id: car.id,
          reason: form.reason, description: form.description.trim(), status: 'pending',
        });
        if (error) throw error;
      }
      setDone(true);
      setForm((f) => ({ ...f, reason: '', description: '', goodFaith: false }));
    } catch {
      toast.error(t('report.failed', 'Не удалось отправить жалобу. Попробуйте позже.'));
    } finally {
      setSending(false);
    }
  };

  const err = (k) => errors[k] && 'border-red-500 focus:border-red-500';
  return (
    <>
      <button type="button" onClick={openForm} className={className || 'mt-3 flex items-center gap-1.5 text-sm text-ink-3 hover:text-red-500'}>
        <Flag className="h-4 w-4" />{t('report.button', 'Пожаловаться')}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md border-line bg-surface text-ink">
          {done ? (
            <div className="py-4 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-brand-text" />
              <DialogTitle className="mt-3 text-lg">{t('report.done_title', 'Жалоба отправлена')}</DialogTitle>
              <DialogDescription className="mt-2 text-sm text-ink-2">{t('report.done_text', 'Мы проверим объявление. На ваш email придёт письмо о том, что жалоба получена.')}</DialogDescription>
              <Button className="mt-5 w-full" onClick={() => setOpen(false)}>{t('common.close', 'Закрыть')}</Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>{t('report.title', 'Пожаловаться на объявление')}</DialogTitle>
                <DialogDescription className="text-ink-3">{title}</DialogDescription>
              </DialogHeader>
              <form onSubmit={submit} noValidate className="space-y-3 pt-1">
                <label className="block text-sm font-medium text-ink">{t('report.reason', 'Причина')}
                  <NativeSelect value={form.reason} onChange={(e) => set('reason', e.target.value)} className={`mt-1.5 ${err('reason') || ''}`} aria-invalid={errors.reason || undefined}>
                    <option value="">{t('car.report_select_reason', 'Выберите причину')}</option>
                    {REASONS.map((r) => <option key={r} value={r}>{t('car.report_' + r)}</option>)}
                  </NativeSelect>
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-ink">{t('report.name', 'Имя')}
                    <input value={form.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" maxLength={100} aria-invalid={errors.name || undefined} className={`mt-1.5 ${FIELD} ${err('name') || ''}`} />
                  </label>
                  <label className="block text-sm font-medium text-ink">Email
                    <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" maxLength={200} aria-invalid={errors.email || undefined} className={`mt-1.5 ${FIELD} ${err('email') || ''}`} />
                  </label>
                </div>
                <Textarea placeholder={t('car.report_placeholder', 'Опишите проблему (необязательно)')} value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} maxLength={2000} className="rounded-xl border-line bg-raised text-ink" />
                {/* honeypot for bots: hidden from people and screen readers */}
                <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} className="hidden" aria-hidden="true" />
                <label className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-sm leading-snug text-ink-2 ${errors.goodFaith ? 'border-red-500' : 'border-line'}`}>
                  <input type="checkbox" checked={form.goodFaith} onChange={(e) => set('goodFaith', e.target.checked)} className="mt-0.5 h-4 w-4 flex-shrink-0 accent-[rgb(var(--cu-brand))]" />
                  <span>{t('report.good_faith', 'Сообщаю добросовестно: информация в жалобе, насколько мне известно, верна')}</span>
                </label>
                <p className="text-xs text-ink-3">{t('report.privacy', 'Email нужен, чтобы подтвердить получение жалобы.')} <Link to="/PrivacyPolicy" className="underline">{t('footer.privacy', 'Политика конфиденциальности')}</Link></p>
                <Button type="submit" disabled={sending} className="w-full">{sending && <Loader2 className="animate-spin" />}{t('report.submit', 'Отправить жалобу')}</Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
