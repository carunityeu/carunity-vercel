import base44 from "@base44/vite-plugin"
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import { SEO_LANGS, SEO_TEXTS, SITE_ORIGIN, OG_LOCALE } from './src/lib/seoTexts.js'

// dist/<lang>.html for every site language: the same app, with <html lang>, title, description,
// canonical and hreflang of that language in <head> (vercel.json serves it for /<lang>/*), so search
// engines and link previews get the right language without running JavaScript.
const escapeHtml = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function languagePages() {
  let outDir = 'dist';
  return {
    name: 'carunity-language-pages',
    apply: 'build',
    configResolved(config) { outDir = config.build.outDir; },
    closeBundle() {
      const base = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      const alternates = SEO_LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE_ORIGIN}/${l}/" />`).join('\n    ')
        + `\n    <link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/" />`;
      for (const lang of SEO_LANGS) {
        const { title, description } = SEO_TEXTS[lang];
        const html = base
          .replace(/<html lang="[^"]*"/, `<html lang="${lang}"`)
          .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
          .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, `$1${escapeHtml(description)}"`)
          .replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*"/g, `$1${escapeHtml(title)}"`)
          .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${SITE_ORIGIN}/${lang}/"`)
          .replace(/(<meta property="og:locale" content=")[^"]*"/, `$1${OG_LOCALE[lang]}"`)
          .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${SITE_ORIGIN}/${lang}/" />\n    ${alternates}`);
        fs.writeFileSync(path.join(outDir, `${lang}.html`), html);
      }
    },
  };
}

// The Vercel–Supabase integration creates its own variable names. Pick the public ones
// (project URL and anon/publishable key) explicitly; never expose SUPABASE_SERVICE_ROLE_KEY.
// When the integration was connected with a custom prefix (e.g. MYDB_SUPABASE_URL), match by suffix.
const first = (env, names, suffix) =>
  names.map((n) => env[n]).find(Boolean)
  || Object.keys(env).filter((k) => suffix.test(k) && !/SERVICE_ROLE|SECRET|JWT/.test(k)).map((k) => env[k]).find(Boolean)
  || '';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  const supabaseUrl = first(env, ['VITE_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_URL'], /SUPABASE_URL$/);
  const supabaseKey = first(env, [
    'VITE_SUPABASE_ANON_KEY', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_ANON_KEY',
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_PUBLISHABLE_KEY',
  ], /SUPABASE_(ANON|PUBLISHABLE)_KEY$/);
  return {
    logLevel: 'error', // Suppress warnings, only show errors
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(supabaseUrl),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(supabaseKey),
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react/jsx-runtime'],
    },
    plugins: [
      base44({
        // Support for legacy code that imports the base44 SDK with @/integrations, @/entities, etc.
        // can be removed if the code has been updated to use the new SDK imports from @base44/sdk
        legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === 'true',
        hmrNotifier: true,
        navigationNotifier: true,
        visualEditAgent: true
      }),
      react(),
      languagePages(),
    ]
  };
});
