import messageDate from '@/lib/messageDate';

export const LANG_LABELS = { ru: 'Russian', en: 'English', et: 'Estonian', lv: 'Latvian', lt: 'Lithuanian' };
export const LOCALE_MAP = { ru: 'ru-RU', en: 'en-US', et: 'et-EE', lv: 'lv-LV', lt: 'lt-LT' };

// Offers travel as service messages: "__OFFER__:15000", "__OFFER_ACCEPTED__:15000", "__OFFER_REJECTED__:15000"
export function offerOf(content = '') {
  const m = /^__(OFFER|OFFER_ACCEPTED|OFFER_REJECTED)__:(\d+)/.exec(content || '');
  return m ? { kind: m[1], amount: parseInt(m[2], 10) } : null;
}

export const formatTime = (date, locale) =>
  messageDate(date).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** 'today' | 'yesterday' | a localised date */
export function dayKey(date, locale) {
  const d = messageDate(date);
  const now = new Date();
  const prev = new Date(now);
  prev.setDate(now.getDate() - 1);
  if (d.toDateString() === now.toDateString()) return 'today';
  if (d.toDateString() === prev.toDateString()) return 'yesterday';
  const sameYear = d.getFullYear() === now.getFullYear();
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'long', ...(sameYear ? {} : { year: 'numeric' }) });
}

/** Short time for the chat list: 14:05 today, "Вчера", 12.11 this year, 12.11.24 before. */
export function listTime(date, locale, t) {
  const d = messageDate(date);
  const key = dayKey(date, locale);
  if (key === 'today') return formatTime(date, locale);
  if (key === 'yesterday') return t('messages.yesterday');
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString(locale, sameYear ? { day: '2-digit', month: '2-digit' } : { day: '2-digit', month: '2-digit', year: '2-digit' });
}

/**
 * Messages of one chat with date separators; each message knows whether it starts / ends a run
 * of messages from the same sender (bubbles in a run sit closer and only the last has a tail).
 */
export function buildThread(messages, locale) {
  const items = [];
  let lastDay = null;
  messages.forEach((msg, i) => {
    const day = dayKey(msg.created_date, locale);
    if (day !== lastDay) { items.push({ type: 'date', label: day, key: `d-${msg.id}` }); lastDay = day; }
    const prev = messages[i - 1];
    const next = messages[i + 1];
    const close = (a, b) => a && b && a.sender_email === b.sender_email && !offerOf(a.content) && !offerOf(b.content)
      && dayKey(a.created_date, locale) === dayKey(b.created_date, locale)
      && Math.abs(messageDate(b.created_date) - messageDate(a.created_date)) < 5 * 60 * 1000;
    items.push({ type: 'msg', msg, first: !close(prev, msg), last: !close(msg, next) });
  });
  return items;
}

export const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
