import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Loader2, MessageSquare } from 'lucide-react';
import MessagesFrame from '@/components/messages/MessagesFrame';
import ChatList from '@/components/messages/ChatList';
import ChatHeader from '@/components/messages/ChatHeader';
import MessageBubble from '@/components/messages/MessageBubble';
import Composer from '@/components/messages/Composer';
import { LANG_LABELS, LOCALE_MAP, buildThread, offerOf } from '@/components/messages/chatUtils';
import '@/components/messages/messages.css';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { base44 } from '@/api/base44Client';
import { supabase } from '@/api/supabaseClient';
import { auth } from '@/api/auth';
import { entities } from '@/api/entities';
import { cn } from '@/lib/utils';
import messageDate from '@/lib/messageDate';
import { resolveViewAsUser } from '@/lib/adminViewAs';

const rows = (res) => (Array.isArray(res) ? res : res?.items || []);
const byDate = (a, b) => messageDate(a.created_date) - messageDate(b.created_date);
const lower = (v) => String(v || '').toLowerCase();

export default function Messages() {
  const { t, i18n } = useTranslation();
  const locale = LOCALE_MAP[i18n.language?.slice(0, 2)] || 'ru-RU';
  const [searchParams, setSearchParams] = useSearchParams();

  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messagesLoaded, setMessagesLoaded] = useState(false);
  const [selectedChatId, setSelectedChatId] = useState(searchParams.get('chat'));
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [reportMsg, setReportMsg] = useState(null);

  const [autoTranslate, setAutoTranslate] = useState(false);
  const [translateLang, setTranslateLang] = useState(() => {
    try { return localStorage.getItem('i18nextLng')?.split('-')[0] || 'ru'; } catch { return 'ru'; }
  });
  const [translations, setTranslations] = useState({});
  const [translating, setTranslating] = useState({});

  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const markingRef = useRef(new Set());

  // ── Data ─────────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      if (!(await auth.isAuthenticated())) { auth.redirectToLogin(); return; }
      const me = await auth.me();
      // In admin "view as" mode the chats belong to the previewed account.
      const resolved = await resolveViewAsUser(me).catch(() => ({ user: me }));
      setUser(resolved.user);
    })();
  }, []);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [sent, received] = await Promise.all([
        entities.Message.filter({ sender_email: user.email }, '-created_date'),
        entities.Message.filter({ receiver_email: user.email }, '-created_date'),
      ]);
      const unique = [...new Map([...rows(sent), ...rows(received)].map((m) => [m.id, m])).values()];
      setMessages(unique.sort(byDate));
      setMessagesLoaded(true);
    })().catch(() => { setMessagesLoaded(true); toast.error(t('messages.load_error', 'Не удалось загрузить сообщения')); });
  }, [user]);

  // Live updates
  useEffect(() => {
    if (!user) return undefined;
    return entities.Message.subscribe(({ type, id, data }) => {
      if (type === 'delete') { setMessages((prev) => prev.filter((m) => m.id !== id)); return; }
      if (lower(data?.sender_email) !== lower(user.email) && lower(data?.receiver_email) !== lower(user.email)) return;
      setMessages((prev) => {
        if (type === 'update') return prev.map((m) => (m.id === id ? { ...m, ...data } : m));
        return prev.some((m) => m.id === data.id) ? prev : [...prev, data].sort(byDate);
      });
    });
  }, [user]);

  const chats = useMemo(() => {
    const map = {};
    for (const msg of messages) {
      const chat = map[msg.chat_id] ||= {
        id: msg.chat_id, messages: [], carId: msg.car_id,
        otherUser: lower(msg.sender_email) === lower(user?.email) ? msg.receiver_email : msg.sender_email,
      };
      chat.messages.push(msg);
      chat.lastMessage = msg; // messages are sorted, so the last one wins
      if (!chat.carId && msg.car_id) chat.carId = msg.car_id;
    }
    return Object.values(map).sort((a, b) => byDate(b.lastMessage, a.lastMessage));
  }, [messages, user]);

  // Cars of the chats, by id (was: the latest 100 listings, so older chats lost their car)
  const carIds = useMemo(() => [...new Set(chats.map((c) => c.carId).filter(Boolean))].sort(), [chats]);
  const { data: cars = {} } = useQuery({
    queryKey: ['chatCars', carIds.join(',')],
    enabled: carIds.length > 0,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const list = rows(await entities.Car.filter({ id: { $in: carIds } }));
      return Object.fromEntries(list.map((c) => [c.id, c]));
    },
  });

  // Names / avatars of chat partners (needs the chat_partners() function in Supabase; falls back to the e-mail name)
  const { data: partners = {} } = useQuery({
    queryKey: ['chatPartners', chats.length],
    enabled: chats.length > 0,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('chat_partners');
      if (error) return {};
      const dealerIds = [...new Set(data.map((p) => p.dealer_id).filter(Boolean))];
      const dealers = dealerIds.length ? rows(await entities.Dealer.filter({ id: { $in: dealerIds } }).catch(() => [])) : [];
      const dealerMap = Object.fromEntries(dealers.map((d) => [d.id, d]));
      return Object.fromEntries(data.map((p) => {
        const dealer = dealerMap[p.dealer_id];
        return [lower(p.email), { name: dealer?.name || p.full_name, avatar: dealer?.logo || p.avatar, isDealer: !!dealer }];
      }));
    },
  });

  const partnerOf = useCallback((chat) => {
    const p = partners[lower(chat.otherUser)] || {};
    return { name: p.name || String(chat.otherUser || '?').split('@')[0], avatar: p.avatar, isDealer: p.isDealer };
  }, [partners]);
  const carOf = useCallback((chat) => cars[chat.carId], [cars]);
  const unreadOf = useCallback((chat) => chat.messages.filter((m) => lower(m.receiver_email) === lower(user?.email) && !m.is_read).length, [user]);
  const unreadTotal = useMemo(() => chats.reduce((n, c) => n + unreadOf(c), 0), [chats, unreadOf]);

  const visibleChats = useMemo(() => {
    const q = search.trim().toLowerCase();
    return chats.filter((chat) => {
      if (filter === 'unread' && !unreadOf(chat)) return false;
      if (!q) return true;
      const car = cars[chat.carId];
      return [partnerOf(chat).name, chat.otherUser, car?.brand, car?.model, car && `${car.brand} ${car.model}`]
        .some((v) => lower(v).includes(q));
    });
  }, [chats, search, filter, cars, partnerOf, unreadOf]);

  const selectedChat = chats.find((c) => c.id === selectedChatId) || null;

  const { data: chatOffers = [], refetch: refetchOffers } = useQuery({
    queryKey: ['chatOffers', selectedChat?.carId],
    enabled: !!selectedChat?.carId,
    queryFn: async () => rows(await entities.PriceOffer.filter({ car_id: selectedChat.carId })),
  });

  // ── Behaviour ────────────────────────────────────────────────────────
  const selectChat = (chat) => {
    setSelectedChatId(chat?.id || null);
    setSearchParams(chat ? { chat: chat.id } : {}, { replace: true });
    setDraft('');
  };

  // Everything incoming in the open chat is read — also messages that arrive while it is open
  useEffect(() => {
    if (!selectedChat || !user || document.visibilityState === 'hidden') return;
    const unread = selectedChat.messages.filter((m) => lower(m.receiver_email) === lower(user.email) && !m.is_read && !markingRef.current.has(m.id));
    if (!unread.length) return;
    unread.forEach((m) => markingRef.current.add(m.id));
    setMessages((prev) => prev.map((m) => (unread.some((u) => u.id === m.id) ? { ...m, is_read: true } : m)));
    Promise.all(unread.map((m) => entities.Message.update(m.id, { is_read: true }))).catch(() => {});
  }, [selectedChat?.id, selectedChat?.messages.length, user]);

  // Scroll: jump to the end when a chat opens, glide when a message arrives
  const lastCountRef = useRef({ id: null, count: 0 });
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !selectedChat) return;
    const prev = lastCountRef.current;
    const opened = prev.id !== selectedChat.id;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 160;
    if (opened) requestAnimationFrame(() => { el.scrollTop = el.scrollHeight; });
    else if (selectedChat.messages.length > prev.count && (nearBottom || lower(selectedChat.lastMessage.sender_email) === lower(user?.email))) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
    lastCountRef.current = { id: selectedChat.id, count: selectedChat.messages.length };
    if (opened && window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus();
  }, [selectedChat?.id, selectedChat?.messages.length]);

  const send = async () => {
    const text = draft.trim();
    if (!text || !selectedChat || isSending) return;
    setIsSending(true);
    setDraft('');
    try {
      await entities.Message.create({
        chat_id: selectedChat.id, sender_email: user.email, receiver_email: selectedChat.otherUser,
        car_id: selectedChat.carId, content: text,
      });
    } catch {
      setDraft(text); // keep what was typed
      toast.error(t('messages.send_error', 'Не удалось отправить сообщение'));
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  const translateMsg = async (msg) => {
    if (translations[msg.id]) {
      setTranslations((prev) => { const next = { ...prev }; delete next[msg.id]; return next; });
      return;
    }
    setTranslating((prev) => ({ ...prev, [msg.id]: true }));
    try {
      const res = await base44.functions.invoke('translateMessage', { text: msg.content, targetLang: LANG_LABELS[translateLang] || translateLang });
      setTranslations((prev) => ({ ...prev, [msg.id]: res.data.translated }));
    } catch {
      toast.error(t('messages.translate_error'));
    } finally {
      setTranslating((prev) => ({ ...prev, [msg.id]: false }));
    }
  };

  useEffect(() => {
    if (!autoTranslate || !user || !selectedChat) return;
    selectedChat.messages
      .filter((m) => lower(m.sender_email) !== lower(user.email) && m.content && !offerOf(m.content) && !translations[m.id] && !translating[m.id])
      .forEach(translateMsg);
  }, [autoTranslate, translateLang, selectedChat?.id, selectedChat?.messages.length]);

  const offerResponded = (msg) => {
    const { amount } = offerOf(msg.content);
    return selectedChat.messages.some((m) => {
      const o = offerOf(m.content);
      return o && o.kind !== 'OFFER' && o.amount === amount && messageDate(m.created_date) > messageDate(msg.created_date);
    });
  };

  const handleOfferAction = async (msg, action) => {
    const { amount } = offerOf(msg.content);
    try {
      const offer = chatOffers.find((o) => lower(o.buyer_email) === lower(msg.sender_email) && o.status === 'pending');
      if (offer) await entities.PriceOffer.update(offer.id, { status: action === 'accept' ? 'accepted' : 'rejected' });
      await entities.Message.create({
        chat_id: selectedChat.id, sender_email: user.email, receiver_email: selectedChat.otherUser, car_id: selectedChat.carId,
        content: `${action === 'accept' ? '__OFFER_ACCEPTED__' : '__OFFER_REJECTED__'}:${amount}`,
      });
      refetchOffers();
      toast.success(action === 'accept' ? t('messages.offer_accepted') : t('messages.offer_rejected'));
    } catch {
      toast.error(t('messages.send_error', 'Не удалось отправить сообщение'));
    }
  };

  const sendReport = async () => {
    const msg = reportMsg;
    setReportMsg(null);
    try {
      await entities.Report.create({
        reporter_email: user.email, target_type: 'user', target_id: msg.sender_email,
        reason: 'inappropriate', description: `Report on message: "${String(msg.content).slice(0, 200)}"`,
      });
      toast.success(t('messages.report_sent'));
    } catch {
      toast.error(t('messages.report_error', 'Не удалось отправить жалобу'));
    }
  };

  const formatEur = (amount) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount);
  const previewOf = (msg) => {
    const o = offerOf(msg?.content);
    if (!o) return msg?.content || '';
    if (o.kind === 'OFFER') return `${t('messages.price_offer')}: ${formatEur(o.amount)}`;
    return o.kind === 'OFFER_ACCEPTED' ? t('messages.accepted') : t('messages.rejected');
  };
  const dayLabel = (key) => (key === 'today' ? t('messages.today') : key === 'yesterday' ? t('messages.yesterday') : key);

  if (!user) {
    return <div className="flex min-h-screen items-center justify-center bg-page"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>;
  }

  const thread = selectedChat ? buildThread(selectedChat.messages, locale) : [];

  return (
    <MessagesFrame selectedChatId={selectedChatId}>
      <div className="mx-auto flex h-full min-h-0 w-full max-w-7xl md:px-4 md:py-4 lg:px-6">
        <div className="flex min-h-0 w-full overflow-hidden bg-surface md:rounded-3xl md:border md:border-line md:shadow-sm">
          {/* Chat list */}
          <aside className={cn('min-h-0 w-full flex-shrink-0 md:w-[320px] md:border-r md:border-line xl:w-[360px]', selectedChat ? 'hidden md:block' : 'block')}>
            <ChatList chats={visibleChats} totalChats={chats.length} loading={!messagesLoaded} selectedId={selectedChatId} onSelect={selectChat}
              search={search} onSearch={setSearch} filter={filter} onFilter={setFilter} unreadTotal={unreadTotal}
              carOf={carOf} partnerOf={partnerOf} unreadOf={unreadOf} previewOf={previewOf} userEmail={user.email} locale={locale} />
          </aside>

          {/* Conversation */}
          <section className={cn('flex min-h-0 min-w-0 flex-1 flex-col bg-page', !selectedChat && 'hidden md:flex')}>
            {selectedChat ? <>
              <ChatHeader chat={selectedChat} car={carOf(selectedChat)} partner={partnerOf(selectedChat)} onBack={() => selectChat(null)} formatEur={formatEur}
                translate={{
                  lang: translateLang, onLang: (code) => { setTranslateLang(code); setTranslations({}); },
                  auto: autoTranslate, onAuto: (v) => { setAutoTranslate(v); if (!v) setTranslations({}); },
                }} />
              <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4 pt-2 sm:px-6">
                <div className="mx-auto max-w-3xl">
                  {thread.map((item) => (item.type === 'date' ? (
                    <div key={item.key} className="sticky top-2 z-10 my-3 flex justify-center">
                      <span className="rounded-full bg-surface/90 px-3 py-1 text-xs font-medium text-ink-3 shadow-sm ring-1 ring-line backdrop-blur">{dayLabel(item.label)}</span>
                    </div>
                  ) : (
                    <MessageBubble key={item.msg.id} msg={item.msg} own={lower(item.msg.sender_email) === lower(user.email)}
                      first={item.first} last={item.last} locale={locale} formatEur={formatEur}
                      offerResponded={offerOf(item.msg.content)?.kind === 'OFFER' && offerResponded(item.msg)} onOfferAction={handleOfferAction}
                      translation={translations[item.msg.id]} translating={!!translating[item.msg.id]}
                      onTranslate={() => translateMsg(item.msg)} onReport={() => setReportMsg(item.msg)} />
                  )))}
                </div>
              </div>
              <Composer ref={inputRef} value={draft} onChange={setDraft} onSend={send} sending={isSending} />
            </> : (
              <div className="flex flex-1 items-center justify-center p-6 text-center">
                <div>
                  <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-surface shadow-sm ring-1 ring-line">
                    <MessageSquare className="h-7 w-7 text-brand-text" />
                  </span>
                  <h2 className="text-lg font-semibold text-ink">{t('messages.select_chat')}</h2>
                  <p className="mt-1 text-sm text-ink-3">{t('messages.select_chat_desc')}</p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      <AlertDialog open={!!reportMsg} onOpenChange={(open) => { if (!open) setReportMsg(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('messages.report_title', 'Пожаловаться на сообщение?')}</AlertDialogTitle>
            <AlertDialogDescription>{t('messages.report_desc', 'Администрация проверит переписку. Собеседник не узнает, кто отправил жалобу.')}</AlertDialogDescription>
          </AlertDialogHeader>
          {reportMsg && <p className="line-clamp-3 rounded-xl bg-raised px-3 py-2 text-sm text-ink-2">{reportMsg.content}</p>}
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel', 'Отмена')}</AlertDialogCancel>
            <AlertDialogAction onClick={sendReport} className="bg-red-600 text-white hover:bg-red-700">{t('messages.report')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </MessagesFrame>
  );
}
