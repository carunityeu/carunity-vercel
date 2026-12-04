// 1) Language: page URLs without /et /ru /en /lv /lt are redirected to the visitor's language
//    (saved choice → browser language → country by IP → English) before the page loads.
// 2) Site gate: while CarUnity is being tested, the whole site (pages, assets, /api) asks for a shared
// login and password in the browser's own dialog (HTTP Basic Auth). It is separate from the site's
// account sign-in (Supabase), which keeps working behind the gate.
//
// Vercel → Project → Settings → Environment Variables:
//   SITE_GATE_USER, SITE_GATE_PASSWORD — the shared login. If either is empty, the gate is off.
// Runs on Vercel only (Routing Middleware); `npm run dev` is not gated.

export const config = { matcher: '/:path*' };

const unauthorized = () => new Response('Authentication required', {
  status: 401,
  headers: {
    'WWW-Authenticate': 'Basic realm="CarUnity test", charset="UTF-8"',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
  },
});

// Constant-time comparison, so the response time does not hint at how much of the password matched
function safeEqual(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

const LANGS = ['et', 'ru', 'en', 'lv', 'lt'];
const COUNTRY_LANG = { EE: 'et', LV: 'lv', LT: 'lt', RU: 'ru', BY: 'ru', UA: 'ru', KZ: 'ru' };

/** Visitor's language: cookie from an earlier choice, then Accept-Language, then the country, then English. */
export function pickLanguage(request) {
  const cookie = /(?:^|;\s*)cu_lang=([a-z]{2})/.exec(request.headers.get('cookie') || '')?.[1];
  if (LANGS.includes(cookie)) return cookie;
  const accepted = (request.headers.get('accept-language') || '').split(',')
    .map((part) => { const [tag, q] = part.trim().split(';q='); return { lang: tag.slice(0, 2).toLowerCase(), q: q ? Number(q) : 1 }; })
    .filter((x) => x.lang && x.q > 0).sort((a, b) => b.q - a.q);
  // The first browser language the site has wins (an English browser in Tallinn gets English)
  const own = accepted.find((x) => LANGS.includes(x.lang));
  if (own) return own.lang;
  const country = (request.headers.get('x-vercel-ip-country') || '').toUpperCase();
  if (COUNTRY_LANG[country]) return COUNTRY_LANG[country];
  return 'en';
}

/** Page URL without a language prefix → redirect to the same page under the visitor's language. */
function languageRedirect(request) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (/^\/(et|ru|en|lv|lt)(\/|$)/.test(path)) return undefined;
  if (path.startsWith('/api/') || path.startsWith('/assets/') || /\.[a-z0-9]+$/i.test(path)) return undefined;
  url.pathname = `/${pickLanguage(request)}${path === '/' ? '/' : path}`;
  return new Response(null, { status: 307, headers: { Location: url.toString(), 'Cache-Control': 'no-store', Vary: 'Accept-Language, Cookie' } });
}

export default function middleware(request) {
  const user = process.env.SITE_GATE_USER;
  const password = process.env.SITE_GATE_PASSWORD;
  if (!user || !password) return languageRedirect(request); // gate not configured: site is open

  const header = request.headers.get('authorization') || '';
  if (!header.startsWith('Basic ')) return unauthorized();
  let decoded = '';
  try {
    decoded = new TextDecoder().decode(Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)));
  } catch {
    return unauthorized();
  }
  const sep = decoded.indexOf(':');
  if (sep < 0) return unauthorized();
  const okUser = safeEqual(decoded.slice(0, sep), user);
  const okPassword = safeEqual(decoded.slice(sep + 1), password);
  return okUser && okPassword ? languageRedirect(request) : unauthorized();
}
