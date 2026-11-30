import React, { forwardRef, useLayoutEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2, SendHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Message field that grows with the text (up to ~5 lines) and shrinks back after sending. */
const Composer = forwardRef(function Composer({ value, onChange, onSend, sending }, ref) {
  const { t } = useTranslation();
  useLayoutEffect(() => {
    const el = ref?.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [value, ref]);

  const canSend = value.trim() && !sending;
  return (
    <div className="shrink-0 border-t border-line bg-surface px-2 py-2.5 sm:px-4 sm:py-3">
      <div className="flex items-end gap-2">
        <textarea
          ref={ref}
          value={value}
          rows={1}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); onSend(); } }}
          placeholder={t('messages.input_placeholder')}
          aria-label={t('messages.input_placeholder')}
          className="max-h-[132px] min-h-[44px] flex-1 resize-none rounded-2xl border border-transparent bg-raised px-4 py-[11px] text-[15px] leading-snug text-ink outline-none placeholder:text-ink-3 focus:border-brand/40 focus:bg-surface"
        />
        <button type="button" onClick={onSend} disabled={!canSend} aria-label={t('messages.send')}
          className={cn('flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full transition-colors',
            canSend ? 'bg-brand text-white hover:bg-brand-hover' : 'bg-raised text-ink-3')}>
          {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <SendHorizontal className="h-5 w-5" />}
        </button>
      </div>
      <p className="ml-4 mt-1.5 hidden text-[11px] text-ink-3 md:block">{t('messages.enter_hint')}</p>
    </div>
  );
});

export default Composer;
