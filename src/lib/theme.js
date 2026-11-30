// Colour theme: 'system' (follows the phone / computer), 'light' or 'dark'.
// The choice is kept in localStorage ('cu_theme'); the class "dark" on <html> switches the palette
// (design tokens in index.css, Tailwind dark: variants). index.html applies it before the first
// paint, so the page does not flash in the wrong colours.
import { useEffect, useState } from 'react';

const KEY = 'cu_theme';
const EVENT = 'cu-theme-change';
const media = () => window.matchMedia('(prefers-color-scheme: dark)');

export function getThemePref() {
  try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : 'system'; } catch { return 'system'; }
}
export const resolveTheme = (pref) => (pref === 'system' ? (media().matches ? 'dark' : 'light') : pref);

export function applyTheme(pref = getThemePref()) {
  const dark = resolveTheme(pref) === 'dark';
  const root = document.documentElement;
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#101014' : '#ffffff');
}

export function setThemePref(pref) {
  try { if (pref === 'system') localStorage.removeItem(KEY); else localStorage.setItem(KEY, pref); } catch { /* storage blocked */ }
  applyTheme(pref);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: pref }));
}

/** Keeps the page in sync with the device when the preference is 'system'. Call once (Layout). */
export function watchSystemTheme() {
  const mq = media();
  const onChange = () => { if (getThemePref() === 'system') applyTheme('system'); };
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

/** [pref, setPref] for switches (account menu, phone menu). */
export function useThemePref() {
  const [pref, setPref] = useState(getThemePref);
  useEffect(() => {
    const on = (e) => setPref(e.detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return [pref, setThemePref];
}
