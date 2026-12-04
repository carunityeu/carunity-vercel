// Site gate: while CarUnity is being tested, the whole site (pages, assets, /api) asks for a shared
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

export default function middleware(request) {
  const user = process.env.SITE_GATE_USER;
  const password = process.env.SITE_GATE_PASSWORD;
  if (!user || !password) return undefined; // gate not configured: site is open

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
  return okUser && okPassword ? undefined : unauthorized();
}
