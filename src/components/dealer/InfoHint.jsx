import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

export default function InfoHint({ titleKey, descKey, side = 'top', align = 'center', className }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const title = titleKey ? t(titleKey) : '';
  const desc = descKey ? t(descKey) : '';
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            'inline-flex items-center justify-center w-4 h-4 rounded-full text-ink-3 hover:text-brand-text hover:bg-raised transition-colors flex-shrink-0',
            className
          )}
          aria-label={title}
        >
          <Info className="w-3.5 h-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent side={side} align={align} className="w-[280px] bg-surface border-line text-ink-2 p-4 z-50">
        <p className="text-sm font-semibold text-ink mb-1.5">{title}</p>
        <p className="text-xs text-ink-3 leading-relaxed">{desc}</p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="mt-3 text-xs font-medium text-brand-text hover:text-brand-text"
        >
          {t('dealer.info_close')}
        </button>
      </PopoverContent>
    </Popover>
  );
}