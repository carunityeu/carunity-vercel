import React from 'react';
import { useTranslation } from 'react-i18next';
import { Monitor, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useThemePref } from '@/lib/theme';

const OPTIONS = [
  { value: 'system', icon: Monitor, key: 'theme.system', fallback: 'Как на устройстве', shortKey: 'theme.system_short', shortFallback: 'Авто' },
  { value: 'light', icon: Sun, key: 'theme.light', fallback: 'Светлая' },
  { value: 'dark', icon: Moon, key: 'theme.dark', fallback: 'Тёмная' },
];

/** Theme switch: device / light / dark. `compact` shows icons only (narrow menus). */
export default function ThemeSwitch({ compact = false, className }) {
  const { t } = useTranslation();
  const [pref, setPref] = useThemePref();
  return (
    <div role="radiogroup" aria-label={t('theme.title', 'Тема')} className={cn('grid grid-cols-3 gap-1 rounded-xl bg-raised p-1', className)}>
      {OPTIONS.map(({ value, icon: Icon, key, fallback, shortKey, shortFallback }) => {
        const on = pref === value;
        return (
          <button key={value} type="button" role="radio" aria-checked={on} title={t(key, fallback)}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setPref(value); }}
            className={cn('flex h-9 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium',
              on ? 'bg-surface text-ink shadow-sm' : 'text-ink-3')}>
            <Icon className="h-4 w-4 flex-shrink-0" />
            {!compact && <span className="truncate">{shortKey ? t(shortKey, shortFallback) : t(key, fallback)}</span>}
          </button>
        );
      })}
    </div>
  );
}
