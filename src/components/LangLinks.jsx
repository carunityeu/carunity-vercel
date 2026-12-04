import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SEO_LANGS, SEO_TEXTS, SITE_ORIGIN, OG_LOCALE } from '@/lib/seoTexts';

const setMeta = (selector, attr, value) => { const el = document.head.querySelector(selector); if (el) el.setAttribute(attr, value); };

/**
 * Keeps <head> in step with the current page and language: canonical URL, hreflang alternates
 * (the same page in the other languages, x-default = without prefix), <html lang> and the
 * language's description. Pages may still set their own title afterwards.
 */
export default function LangLinks({ lang }) {
  const { pathname, search } = useLocation();
  useEffect(() => {
    const path = pathname === '/' ? '/' : pathname;
    const keep = new URLSearchParams(search);
    // Only parameters that change the content belong in the canonical URL (id of a listing, filters)
    for (const k of [...keep.keys()]) if (/^(utm_|fbclid|gclid|returnTo|payment)/.test(k)) keep.delete(k);
    const qs = keep.toString() ? `?${keep}` : '';
    document.head.querySelectorAll('link[data-cu-lang]').forEach((el) => el.remove());
    const add = (attrs) => { const l = document.createElement('link'); Object.entries(attrs).forEach(([k, v]) => l.setAttribute(k, v)); l.setAttribute('data-cu-lang', ''); document.head.appendChild(l); };
    document.head.querySelectorAll('link[rel="canonical"]:not([data-cu-lang]), link[rel="alternate"][hreflang]:not([data-cu-lang])').forEach((el) => el.remove());
    add({ rel: 'canonical', href: `${SITE_ORIGIN}/${lang}${path}${qs}` });
    for (const l of SEO_LANGS) add({ rel: 'alternate', hreflang: l, href: `${SITE_ORIGIN}/${l}${path}${qs}` });
    add({ rel: 'alternate', hreflang: 'x-default', href: `${SITE_ORIGIN}${path}${qs}` });

    const texts = SEO_TEXTS[lang] || SEO_TEXTS.en;
    document.documentElement.lang = lang;
    setMeta('meta[name="description"]', 'content', texts.description);
    setMeta('meta[property="og:description"]', 'content', texts.description);
    setMeta('meta[property="og:locale"]', 'content', OG_LOCALE[lang]);
    setMeta('meta[property="og:url"]', 'content', `${SITE_ORIGIN}/${lang}${path}`);
    if (path === '/') document.title = texts.title;
  }, [lang, pathname, search]);
  return null;
}
