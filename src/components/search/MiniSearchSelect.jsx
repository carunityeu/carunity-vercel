import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

const text = (o) => (typeof o === 'string' ? o : o.label);
const valueOf = (o) => (typeof o === 'string' ? o : o.value);

/**
 * Searchable select (brands, models). Typing "b" shows what starts with B first, then words that
 * start with B ("Alfa Romeo Brera"), then the rest that contains it. Arrows + Enter pick an option.
 * triggerClassName replaces the default field look (the home search uses the design-code field).
 */
export default function MiniSearchSelect({ value, onChange, options, placeholder, anyLabel, triggerClassName }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const containerRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    const rank = (o) => {
      const l = text(o).toLowerCase();
      if (l.startsWith(q)) return 0;
      if (l.split(/[\s\-/]+/).some((w) => w.startsWith(q))) return 1;
      return l.includes(q) ? 2 : 3;
    };
    return options.map((o) => [o, rank(o)]).filter(([, r]) => r < 3)
      .sort((a, b) => a[1] - b[1] || text(a[0]).localeCompare(text(b[0]))).map(([o]) => o);
  }, [options, query]);

  useEffect(() => {
    if (open) { setQuery(''); setActive(0); setTimeout(() => inputRef.current?.focus(), 30); }
  }, [open]);
  useEffect(() => { setActive(0); }, [query]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  useEffect(() => {
    const handleClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSelect = (val) => { onChange(val); setOpen(false); setQuery(''); };
  const handleClear = (e) => { e.stopPropagation(); onChange(''); };
  const selected = value ? options.find((o) => valueOf(o) === value) : null;
  const clearLabel = anyLabel || t('common.any_option', 'Any');

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, filtered.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (filtered[active]) handleSelect(valueOf(filtered[active])); }
    else if (e.key === 'Escape') setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      {/* The field itself becomes the search box when open — no second input in the list */}
      <div
        role="combobox" aria-expanded={open} tabIndex={open ? -1 : 0}
        onClick={() => { if (!open) setOpen(true); }}
        onKeyDown={(e) => { if (!open && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')) { e.preventDefault(); setOpen(true); } }}
        className={cn(triggerClassName || 'flex h-9 w-full items-center justify-between rounded-xl bg-raised px-3 text-xs text-ink focus:outline-none', 'cursor-pointer')}
      >
        {open ? (
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={selected ? text(selected) : value || placeholder}
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-inherit text-ink outline-none placeholder:text-ink-3 focus:ring-0"
          />
        ) : (
          <span className={cn('truncate', value ? 'text-ink' : 'text-ink-3')}>{selected ? text(selected) : value || placeholder}</span>
        )}
        <div className="flex items-center gap-0.5">
          {value && !open && (
            <span onClick={handleClear} className="p-0.5 text-ink-3 hover:text-red-400">
              <X className="h-3 w-3" />
            </span>
          )}
          <ChevronDown onClick={(e) => { if (open) { e.stopPropagation(); setOpen(false); } }}
            className={cn('h-3.5 w-3.5 text-ink-3 transition-transform', open && 'rotate-180')} />
        </div>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-[200] mt-1 min-w-[200px] overflow-hidden rounded-xl border border-line bg-surface shadow-xl">
          <div ref={listRef} className="max-h-60 overflow-y-auto py-1" role="listbox">
            {!query && (
              <button type="button" onClick={() => handleSelect('')}
                className="w-full px-3 py-2 text-left text-sm text-ink-3 hover:bg-brand/15 hover:text-ink">
                {clearLabel}
              </button>
            )}
            {filtered.length === 0 && (
              <div className="px-3 py-3 text-center text-sm text-ink-3">{t('common.nothing_found')}</div>
            )}
            {filtered.map((opt, i) => {
              const val = valueOf(opt);
              return (
                <button key={`${val}-${i}`} type="button" data-index={i} role="option" aria-selected={value === val}
                  onMouseEnter={() => setActive(i)} onClick={() => handleSelect(val)}
                  className={cn('w-full px-3 py-2 text-left text-sm',
                    i === active ? 'bg-brand/15 text-ink' : 'text-ink-2',
                    value === val && 'font-semibold text-brand-text')}>
                  {text(opt)}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
