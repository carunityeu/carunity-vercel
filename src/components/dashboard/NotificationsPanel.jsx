import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { auth } from '@/api/auth';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';


import { Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const CARD = 'bg-[#1b1b22] border border-[#292a32]';

export default function NotificationsPanel({ user, onUserUpdate }) {
  const { t } = useTranslation();
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    notify_email: user?.notify_email !== false,
    notify_new_cars: user?.notify_new_cars !== false,
    notify_price_drop: user?.notify_price_drop !== false,
    notify_messages: user?.notify_messages !== false
  });

  const save = async () => {
    setIsSaving(true);
    try {
      await auth.updateMe(form);
      onUserUpdate(form);
      toast.success(t('dashboard.profile_saved'));
    } finally {
      setIsSaving(false);
    }
  };

  const toggles = [
    { key: 'notify_email', label: t('dashboard.notify_email'), desc: t('dashboard.notify_email_desc') },
    { key: 'notify_new_cars', label: t('dashboard.notify_new_cars'), desc: t('dashboard.notify_new_cars_desc') },
    { key: 'notify_price_drop', label: t('dashboard.notify_price_drop'), desc: t('dashboard.notify_price_drop_desc') },
    { key: 'notify_messages', label: t('dashboard.notify_messages'), desc: t('dashboard.notify_messages_desc') }
  ];

  return (
    <div className="space-y-5">
      <h1 className="text-xl sm:text-2xl font-bold text-white">{t('account.nav_notifications')}</h1>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6">
        <div className="divide-y divide-border">
          {toggles.map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-5 py-5">
              <div className="min-w-0">
                <div className="font-medium text-white text-sm">{item.label}</div>
                <div className="text-sm leading-relaxed text-muted-foreground mt-1 max-w-md">{item.desc}</div>
              </div>
              <Switch
                aria-label={item.label}
                className="shrink-0"
                checked={form[item.key]}
                onCheckedChange={(value) => setForm({ ...form, [item.key]: value })}
              />
            </div>
          ))}
        </div>

        <Button onClick={save} variant="outline" className="mt-5 h-11 w-full sm:w-auto gap-2 bg-secondary text-foreground border-border hover:bg-accent" disabled={isSaving}>
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          {t('dashboard.save_changes')}
        </Button>
      </section>
    </div>
  );
}