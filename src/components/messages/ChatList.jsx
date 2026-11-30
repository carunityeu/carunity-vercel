import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, MessageSquare, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import ChatAvatar from '@/components/messages/ChatAvatar';
import { listTime } from '@/components/messages/chatUtils';

function Row({ car, partner, active, unread, preview, ownLast, time, onSelect }) {
  const { t } = useTranslation();
  return (
    <button type="button" onClick={onSelect} aria-current={active ? 'true' : undefined}
      className={cn('flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors',
        active ? 'bg-brand/10' : 'hover:bg-raised')}>
      <ChatAvatar car={car} name={partner.name} avatar={partner.avatar} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className={cn('truncate text-[15px] text-ink', unread ? 'font-bold' : 'font-semibold')}>{partner.name}</span>
          <span className={cn('flex-shrink-0 text-xs', unread ? 'font-semibold text-brand-text' : 'text-ink-3')}>{time}</span>
        </span>
        {car && <span className="block truncate text-xs text-ink-3">{car.brand} {car.model}{car.year ? `, ${car.year}` : ''}</span>}
        <span className="mt-0.5 flex items-center gap-2">
          <span className={cn('min-w-0 flex-1 truncate text-[13px]', unread ? 'font-medium text-ink' : 'text-ink-2')}>
            {ownLast && <span className="text-ink-3">{t('messages.you')}: </span>}{preview}
          </span>
          {unread > 0 && (
            <span className="flex h-5 min-w-[20px] flex-shrink-0 items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

export default function ChatList({
  chats, loading, totalChats, selectedId, onSelect, search, onSearch, filter, onFilter,
  unreadTotal, carOf, partnerOf, unreadOf, previewOf, userEmail, locale,
}) {
  const { t } = useTranslation();
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 space-y-3 px-4 pb-3 pt-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="flex items-center gap-2 text-xl font-bold text-ink">
            {t('messages.title')}
            {unreadTotal > 0 && <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white">{unreadTotal}</span>}
          </h1>
          <Link to="/Dashboard?tab=overview" className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-ink-3 hover:bg-raised hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" />{t('account.breadcrumb')}
          </Link>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
          <input value={search} onChange={(e) => onSearch(e.target.value)}
            placeholder={t('messages.search_placeholder', 'Поиск по имени или машине')} aria-label={t('messages.search')}
            className="h-10 w-full rounded-xl border border-transparent bg-raised pl-10 pr-9 text-sm text-ink outline-none placeholder:text-ink-3 focus:border-brand/40 focus:bg-surface" />
          {search && (
            <button type="button" onClick={() => onSearch('')} aria-label={t('common.clear', 'Очистить')}
              className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-3 hover:text-ink">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="flex gap-1.5" role="tablist">
          {[['all', t('messages.all', 'Все')], ['unread', t('messages.unread_filter', 'Непрочитанные')]].map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={filter === key} onClick={() => onFilter(key)}
              className={cn('h-8 rounded-full px-3.5 text-xs font-semibold transition-colors',
                filter === key ? 'bg-ink text-page' : 'bg-raised text-ink-2 hover:text-ink')}>
              {label}{key === 'unread' && unreadTotal > 0 ? ` · ${unreadTotal}` : ''}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-3 py-2.5">
              <span className="h-12 w-12 animate-pulse rounded-xl bg-raised" />
              <span className="flex-1 space-y-2"><span className="block h-3 w-2/3 animate-pulse rounded bg-raised" /><span className="block h-3 w-1/2 animate-pulse rounded bg-raised" /></span>
            </div>
          ))
        ) : chats.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-raised"><MessageSquare className="h-6 w-6 text-ink-3" /></span>
            {totalChats === 0 ? <>
              <p className="font-semibold text-ink">{t('messages.no_chats')}</p>
              <p className="mt-1 text-sm text-ink-3">{t('messages.no_chats_hint', 'Напишите продавцу на странице объявления — переписка появится здесь.')}</p>
              <Link to="/Catalog" className="mt-4 inline-flex h-10 items-center rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-hover">{t('messages.to_catalog', 'Перейти в каталог')}</Link>
            </> : <p className="text-sm text-ink-3">{t('messages.no_results', 'Ничего не найдено')}</p>}
          </div>
        ) : chats.map((chat) => (
          <Row key={chat.id} car={carOf(chat)} partner={partnerOf(chat)} active={selectedId === chat.id}
            unread={unreadOf(chat)} preview={previewOf(chat.lastMessage)} ownLast={chat.lastMessage.sender_email === userEmail}
            time={listTime(chat.lastMessage.created_date, locale, t)} onSelect={() => onSelect(chat)} />
        ))}
      </div>
    </div>
  );
}
