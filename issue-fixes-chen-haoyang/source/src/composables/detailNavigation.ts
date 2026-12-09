import type { LocationQuery, RouteLocationNormalizedLoaded, RouteLocationRaw } from 'vue-router';

// Carry one immediate source and one list origin instead of nesting whole URLs.
function localUrl(value: unknown): URL | null {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\') || value.length > 1600) return null;
  try { const url = new URL(value, 'https://app.invalid'); return url.origin === 'https://app.invalid' ? url : null; }
  catch { return null; }
}

export function listReturn(value: unknown): string | null {
  const url = localUrl(value);
  if (!url || !['/', '/idle', '/forum', '/my-posts', '/my-products', '/my-reports', '/favorites', '/profile'].includes(url.pathname)) return null;
  const query = new URLSearchParams();
  const allowed = new Set(['keyword', 'category', 'tag_id', 'campus', 'post_type', 'page']);
  for (const [key, value] of url.searchParams) {
    if (allowed.has(key) && value && !query.has(key)) query.set(key, value);
  }
  if (url.pathname === '/my-posts') {
    const from = url.searchParams.get('from');
    if (from === '/profile' || from === '/forum' || from?.startsWith('/forum?')) query.set('from', from);
  }
  return url.pathname + (query.size ? `?${query}` : '');
}

function detailPath(value: unknown): string | null {
  const url = localUrl(value);
  return url && /^\/(product|forum)\/[1-9]\d*$/.test(url.pathname) ? url.pathname : null;
}

export function detailContext(query: LocationQuery): Record<string, string> {
  const from = listReturn(query.from) || detailPath(query.from);
  const origin = listReturn(query.origin);
  return { ...(from ? { from } : {}), ...(origin ? { origin } : {}) };
}

export function relatedDestination(path: string, route: RouteLocationNormalizedLoaded): RouteLocationRaw {
  const fallback = route.path.startsWith('/product/') ? '/idle' : '/forum';
  const origin = listReturn(route.query.origin) || listReturn(route.query.from) || fallback;
  return { path, query: { from: route.path, origin } };
}

export function detailReturn(route: RouteLocationNormalizedLoaded, fallback: string): RouteLocationRaw {
  const list = listReturn(route.query.from);
  if (list) return list;
  const detail = detailPath(route.query.from);
  if (detail && detail !== route.path) return { path: detail, query: { from: listReturn(route.query.origin) || fallback } };
  return fallback;
}
