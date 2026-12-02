// POST /api/report — complaint about a listing from anyone (guests included).
// Saves it to public.reports with the service-role key and emails the reporter a "report received" receipt.
// Vercel env: VITE_SUPABASE_URL (or SUPABASE_URL), SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, EMAIL_FROM (optional).

const REASONS = ['fraud', 'wrong_info', 'duplicate', 'sold', 'inappropriate', 'other'];
const TARGETS = ['car', 'vehicle', 'user', 'dealer'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const RECEIPT = {
  ru: ['Жалоба получена', 'Здравствуйте, {name}! Мы получили вашу жалобу на объявление «{title}» и проверим его в ближайшее время. Если нарушение подтвердится, объявление будет скрыто. Спасибо, что помогаете делать CarUnity безопаснее.'],
  en: ['Report received', 'Hello {name}, we have received your report about the listing "{title}" and will review it shortly. If the violation is confirmed, the listing will be hidden. Thank you for helping keep CarUnity safe.'],
  et: ['Kaebus on kätte saadud', 'Tere, {name}! Saime teie kaebuse kuulutuse „{title}“ kohta ja vaatame selle peagi üle. Kui rikkumine leiab kinnitust, kuulutus peidetakse. Aitäh, et aitate CarUnityt turvalisemaks muuta.'],
  lv: ['Sūdzība saņemta', 'Labdien, {name}! Esam saņēmuši jūsu sūdzību par sludinājumu “{title}” un to drīzumā pārbaudīsim. Ja pārkāpums apstiprināsies, sludinājums tiks paslēpts. Paldies, ka palīdzat padarīt CarUnity drošāku.'],
  lt: ['Skundas gautas', 'Sveiki, {name}! Gavome jūsų skundą dėl skelbimo „{title}“ ir netrukus jį peržiūrėsime. Jei pažeidimas pasitvirtins, skelbimas bus paslėptas. Ačiū, kad padedate CarUnity daryti saugesne.'],
};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => String(s ?? '').trim().slice(0, n);

async function sendReceipt({ to, name, title, lang }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return 'skipped';
  const [subject, text] = RECEIPT[lang] || RECEIPT.en;
  const body = text.replace('{name}', name).replace('{title}', title);
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0a1f16">
    <div style="font-size:22px;font-weight:700;margin-bottom:16px">Car<span style="color:#067a55">Unity</span></div>
    <h1 style="font-size:20px;margin:0 0 12px">${esc(subject)}</h1>
    <p style="font-size:15px;line-height:1.6;margin:0 0 16px">${esc(body)}</p>
    <p style="font-size:12px;color:#486154;margin:24px 0 0">CarUnity OÜ · carunity.eu</p></div>`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || 'CarUnity <noreply@carunity.eu>', to: [to], subject: `${subject} — CarUnity`, html, text: body }),
  });
  return r.ok ? 'sent' : `failed ${r.status}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method not allowed' }); }
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (b.website) return res.status(200).json({ ok: true }); // honeypot field filled by bots

  const name = clip(b.name, 100);
  const email = clip(b.email, 200).toLowerCase();
  const reason = String(b.reason || '');
  const targetType = TARGETS.includes(b.targetType) ? b.targetType : 'car';
  const targetId = clip(b.targetId, 64);
  if (!name || !EMAIL_RE.test(email) || !REASONS.includes(reason) || !targetId || b.goodFaith !== true) {
    return res.status(400).json({ error: 'invalid' });
  }

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(503).json({ error: 'not_configured' });

  const insert = await fetch(`${url}/rest/v1/reports`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({
      reporter_email: email, reporter_name: name, created_by: email, good_faith: true,
      target_type: targetType, target_id: targetId, reason, description: clip(b.description, 2000), status: 'pending',
    }),
  });
  if (!insert.ok) return res.status(500).json({ error: 'save_failed' });

  let mail = 'skipped';
  try { mail = await sendReceipt({ to: email, name, title: clip(b.title, 120) || targetId, lang: String(b.lang || 'en').slice(0, 2) }); } catch { mail = 'failed'; }
  return res.status(200).json({ ok: true, mail });
}
