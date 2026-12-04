// Language in the URL: every page lives under /et, /ru, /en, /lv or /lt (carunity.eu/et/Catalog).
// The router's basename is that prefix, so links inside the app stay plain ("/Catalog").
// On Vercel the middleware redirects prefix-less URLs to the right language before the page loads;
// in `npm run dev` (and as a safety net) ensureLangInUrl() does the same in the browser.
import i18n from '@/lib/i18n';

export const SITE_LANGS = ['et', 'ru', 'en', 'lv', 'lt'];
const PREFIX = /^\/(et|ru|en|lv|lt)(?=\/|$)/;

export const langFromPath = (pathname) => PREFIX.exec(pathname)?.[1] || null;
export const stripLang = (pathname) => pathname.replace(PREFIX, '') || '/';

/** Saves the choice for the next visit to carunity.eu/ (cookie for the server, localStorage for i18next). */
export function rememberLang(code) {
  try { document.cookie = `cu_lang=${code}; path=/; max-age=31536000; samesite=lax`; } catch { /* cookies blocked */ }
  try { localStorage.setItem('i18nextLng', code); } catch { /* storage blocked */ }
}

/** Before the first render: make sure the URL has a language prefix and i18next uses it. Returns the language. */
export function ensureLangInUrl() {
  const { pathname, search, hash } = window.location;
  let lang = langFromPath(pathname);
  if (!lang) {
    const detected = (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2);
    lang = SITE_LANGS.includes(detected) ? detected : 'en';
    window.history.replaceState(window.history.state, '', `/${lang}${pathname === '/' ? '/' : pathname}${search}${hash}`);
  }
  if ((i18n.language || '').slice(0, 2) !== lang) i18n.changeLanguage(lang);
  rememberLang(lang);
  document.documentElement.lang = lang;
  return lang;
}

/**
 * Switches the site language: same page under the other prefix (/et/Catalog → /ru/Catalog).
 * App listens for 'cu:lang' and remounts the router with the new basename (no full reload).
 */
export function switchLanguage(code) {
  if (!SITE_LANGS.includes(code)) return;
  rememberLang(code);
  i18n.changeLanguage(code);
  document.documentElement.lang = code;
  const { pathname, search, hash } = window.location;
  const rest = stripLang(pathname);
  window.history.replaceState(window.history.state, '', `/${code}${rest === '/' ? '/' : rest}${search}${hash}`);
  window.dispatchEvent(new CustomEvent('cu:lang', { detail: code }));
}
