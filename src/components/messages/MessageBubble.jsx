import React from 'react';
import { useTranslation } from 'react-i18next';
import { Check, CheckCheck, Flag, Languages, Loader2, Tag, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatTime, offerOf } from '@/components/messages/chatUtils';

/** Price offer card; the receiver can accept or decline while it is still open. */
function OfferCard({ msg, own, amount, locale, responded, onAccept, onDecline, formatEur }) {
  const { t } = useTranslation();
  return (
    <div className={cn('my-2 flex', own ? 'justify-end' : 'justify-start')}>
      <div className="w-[260px] max-w-[85%] overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
        <div className={cn('flex items-center gap-2 px-4 py-2 text-xs font-semibold', own ? 'bg-brand/10 text-brand-text' : 'bg-raised text-ink-2')}>
          <Tag className="h-3.5 w-3.5" />{own ? t('messages.you_offered') : t('messages.price_offer')}
        </div>
        <div className="px-4 pb-3 pt-2.5">
          <p className="text-2xl font-bold tracking-tight text-ink">{formatEur(amount)}</p>
          <p className="mt-0.5 text-[11px] text-ink-3">{formatTime(msg.created_date, locale)}</p>
          {!own && !responded && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={onAccept}
                className="flex h-9 items-center justify-center gap-1 rounded-xl bg-brand text-xs font-semibold text-white hover:bg-brand-hover">
                <Check className="h-3.5 w-3.5" />{t('messages.accept')}
              </button>
              <button type="button" onClick={onDecline}
                className="flex h-9 items-center justify-center gap-1 rounded-xl bg-raised text-xs font-semibold text-ink hover:bg-line">
                <X className="h-3.5 w-3.5" />{t('messages.decline')}
              </button>
            </div>
          )}
          {responded && <p className="mt-2 text-xs text-ink-3">{t('messages.offer_processed')}</p>}
        </div>
      </div>
    </div>
  );
}

export default function MessageBubble({
  msg, own, first, last, locale, formatEur,
  offerResponded, onOfferAction, translation, translating, onTranslate, onReport,
}) {
  const { t } = useTranslation();
  const offer = offerOf(msg.content);

  if (offer?.kind === 'OFFER') {
    return <OfferCard msg={msg} own={own} amount={offer.amount} locale={locale} formatEur={formatEur}
      responded={offerResponded} onAccept={() => onOfferAction(msg, 'accept')} onDecline={() => onOfferAction(msg, 'reject')} />;
  }
  if (offer) {
    const accepted = offer.kind === 'OFFER_ACCEPTED';
    return (
      <div className="my-3 flex justify-center">
        <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium',
          accepted ? 'bg-brand/10 text-brand-text' : 'bg-raised text-ink-2')}>
          {accepted ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
          {t(accepted ? 'messages.offer_accepted_label' : 'messages.offer_rejected_label', { amount: formatEur(offer.amount) })}
        </span>
      </div>
    );
  }

  return (
    <div className={cn('group flex items-end gap-1', own ? 'justify-end' : 'justify-start', first ? 'mt-3' : 'mt-0.5')}>
      <div className={cn(
        'relative min-w-0 max-w-[82%] px-3.5 py-2 text-[15px] leading-snug shadow-sm sm:max-w-[70%]',
        own ? 'bg-brand text-white' : 'border border-line bg-surface text-ink',
        'rounded-2xl',
        own && !first && 'rounded-tr-md', own && !last && 'rounded-br-md', own && last && 'rounded-br-[6px]',
        !own && !first && 'rounded-tl-md', !own && !last && 'rounded-bl-md', !own && last && 'rounded-bl-[6px]',
      )}>
        <p className="whitespace-pre-wrap break-words">
          {msg.content}
          {/* invisible spacer keeps the time from overlapping the last line */}
          <span className="invisible ml-2 inline-block text-[11px]" aria-hidden="true">00:00{own ? ' ✓✓' : ''}</span>
        </p>
        {translation && (
          <p className="mt-1.5 border-t border-line pt-1.5 text-sm italic text-ink-2">{translation}</p>
        )}
        <span className={cn('absolute bottom-1.5 right-3 flex items-center gap-0.5 text-[11px] leading-none', own ? 'text-white/75' : 'text-ink-3')}>
          {formatTime(msg.created_date, locale)}
          {own && (msg.is_read ? <CheckCheck className="h-3.5 w-3.5" aria-label={t('messages.read', 'Прочитано')} /> : <Check className="h-3.5 w-3.5" />)}
        </span>
      </div>

      {!own && (
        <div className="message-action mb-0.5 flex flex-shrink-0 items-center transition-opacity">
          <button type="button" onClick={onTranslate} disabled={translating}
            title={translation ? t('messages.hide') : t('messages.translate')} aria-label={translation ? t('messages.hide') : t('messages.translate')}
            className={cn('flex h-8 w-8 items-center justify-center rounded-full hover:bg-raised', translation ? 'text-brand-text' : 'text-ink-3 hover:text-ink')}>
            {translating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
          </button>
          <button type="button" onClick={onReport} title={t('messages.report')} aria-label={t('messages.report')}
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink-3 hover:bg-raised hover:text-red-500">
            <Flag className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
