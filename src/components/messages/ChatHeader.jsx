import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ExternalLink, Languages } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createPageUrl } from '@/utils';
import ChatAvatar from '@/components/messages/ChatAvatar';
import { LANG_LABELS } from '@/components/messages/chatUtils';

/** Translation settings: target language + auto-translate of incoming messages. */
function TranslateMenu({ lang, onLang, auto, onAuto }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
        title={t('messages.translate_settings', 'Перевод')}
        className={cn('flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium transition-colors',
          auto ? 'bg-brand/10 text-brand-text' : 'text-ink-2 hover:bg-raised hover:text-ink')}>
        <Languages className="h-4 w-4" />
        <span className="hidden sm:inline">{auto ? t('messages.auto') : t('messages.translate_settings', 'Перевод')}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-30 mt-2 w-64 rounded-2xl border border-line bg-surface p-3 shadow-xl">
          <p className="mb-2 text-xs font-medium text-ink-3">{t('messages.translate_to', 'Переводить на')}</p>
          <div className="grid grid-cols-2 gap-1.5">
            {Object.keys(LANG_LABELS).map((code) => (
              <button key={code} type="button" onClick={() => onLang(code)} aria-pressed={lang === code}
                className={cn('h-9 rounded-lg text-sm', lang === code ? 'bg-brand text-white' : 'bg-raised text-ink-2 hover:text-ink')}>
                {t(`messages.languages.${code}`)}
              </button>
            ))}
          </div>
          <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-raised px-3 py-2.5">
            <span className="text-sm text-ink">{t('messages.auto')}</span>
            <input type="checkbox" checked={auto} onChange={(e) => onAuto(e.target.checked)} className="peer sr-only" />
            <span className={cn('relative h-5 w-9 rounded-full transition-colors', auto ? 'bg-brand' : 'bg-ink-3/40')}>
              <span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all', auto ? 'left-[18px]' : 'left-0.5')} />
            </span>
          </label>
          <p className="mt-2 text-[11px] leading-snug text-ink-3">{t('messages.auto_hint', 'Входящие сообщения будут переводиться сразу')}</p>
        </div>
      )}
    </div>
  );
}

export default function ChatHeader({ chat, car, partner, onBack, formatEur, translate }) {
  const { t } = useTranslation();
  const carUrl = car ? createPageUrl('CarDetails') + `?id=${chat.carId}` : null;
  return (
    <div className="flex shrink-0 items-center gap-3 border-b border-line bg-surface px-2 py-2.5 sm:px-4">
      <button type="button" onClick={onBack} aria-label={t('messages.back')}
        className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-ink-2 hover:bg-raised md:hidden">
        <ArrowLeft className="h-5 w-5" />
      </button>
      <ChatAvatar car={car} name={partner.name} avatar={partner.avatar} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold leading-tight text-ink">{partner.name}</p>
        {car ? (
          <Link to={carUrl} className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-ink-3 hover:text-ink">
            <span className="truncate">{car.brand} {car.model}{car.year ? `, ${car.year}` : ''}</span>
            {car.price ? <span className="flex-shrink-0 font-semibold text-ink-2">· {formatEur(car.price)}</span> : null}
          </Link>
        ) : partner.isDealer ? <p className="mt-0.5 text-xs text-ink-3">{t('messages.dealer', 'Автосалон')}</p> : null}
      </div>
      {carUrl && (
        <Link to={carUrl} title={t('messages.open_listing', 'Открыть объявление')}
          className="hidden h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-ink-2 hover:bg-raised hover:text-ink lg:flex">
          <ExternalLink className="h-4 w-4" />{t('messages.open_listing', 'Открыть объявление')}
        </Link>
      )}
      <TranslateMenu {...translate} />
    </div>
  );
}
