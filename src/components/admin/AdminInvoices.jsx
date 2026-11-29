import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileText, Loader2, Search } from 'lucide-react';
import { entities } from '@/api/entities';
import { Input } from '@/components/ui/input';

const money = (v, cur = 'eur') => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: (cur || 'eur').toUpperCase() }).format(Number(v) || 0);
const KIND = { listing: 'Размещение', boost: 'Boost', top_spot: 'Top Spot', meta: 'Meta Ads', subscription: 'Подписка дилера' };

/** Payments made on the site (payment_purchases): search, period, total. */
export default function AdminInvoices() {
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const { data = [], isLoading } = useQuery({
    queryKey: ['adminPurchases'],
    queryFn: () => entities.PaymentPurchase.list('-created_date', 1000),
  });
  const rows = useMemo(() => {
    const f = from ? new Date(from + 'T00:00:00') : null;
    const t = to ? new Date(to + 'T23:59:59') : null;
    const s = q.trim().toLowerCase();
    return data.filter((p) => {
      const d = new Date(p.created_date);
      return (!f || d >= f) && (!t || d <= t)
        && (!s || [p.buyer_email, p.reference_id, p.session_id, p.kind].some((v) => (v || '').toLowerCase().includes(s)));
    });
  }, [data, q, from, to]);
  const total = rows.reduce((sum, p) => sum + (p.status === 'refunded' ? 0 : Number(p.amount) || 0), 0);

  return (
    <div className="bg-[#1b1b22] border border-[#292a32] rounded-2xl">
      <div className="p-4 border-b border-[#292a32] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <h3 className="text-white font-semibold flex items-center gap-2"><FileText className="w-5 h-5 text-sky-400" /> Счета и оплаты</h3>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="Email, номер, тип..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-9 h-9 w-56 bg-[#101014] border-[#292a32] text-white" />
          </div>
          <Input type="date" aria-label="С" value={from} onChange={(e) => setFrom(e.target.value)} className="h-9 w-[140px] bg-[#101014] border-[#292a32] text-white text-xs" />
          <span className="text-slate-500">—</span>
          <Input type="date" aria-label="По" value={to} onChange={(e) => setTo(e.target.value)} className="h-9 w-[140px] bg-[#101014] border-[#292a32] text-white text-xs" />
          <span className="text-sm text-slate-400 whitespace-nowrap">Итого: <b className="text-white">{money(total)}</b> · {rows.length} шт.</span>
        </div>
      </div>
      {isLoading ? <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-emerald-500" /></div>
        : rows.length === 0 ? <div className="p-12 text-center text-slate-500">Оплат за выбранный период нет</div>
          : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-[#292a32] text-left text-xs text-slate-500">
                  <th className="px-4 py-2.5 font-medium">Дата</th><th className="px-4 py-2.5 font-medium">Покупатель</th>
                  <th className="px-4 py-2.5 font-medium">Что оплачено</th><th className="px-4 py-2.5 font-medium text-right">Сумма</th><th className="px-4 py-2.5 font-medium">Статус</th>
                </tr></thead>
                <tbody className="divide-y divide-[#292a32]">
                  {rows.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{new Date(p.created_date).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}</td>
                      <td className="px-4 py-3 text-white">{p.buyer_email || '—'}</td>
                      <td className="px-4 py-3 text-slate-300">
                        {KIND[p.kind] || p.kind || '—'}
                        {Array.isArray(p.items) && p.items.length > 0 && <span className="block text-xs text-slate-500">{p.items.map((i) => i.name || i.id).filter(Boolean).join(', ')}</span>}
                      </td>
                      <td className="px-4 py-3 text-right text-white whitespace-nowrap">{money(p.amount, p.currency)}</td>
                      <td className="px-4 py-3 text-slate-400">{p.status || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
    </div>
  );
}
