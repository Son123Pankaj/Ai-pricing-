/** Support hosting under a subfolder (e.g. /aipricing/). BASE is '' when hosted at the domain root. */
export const BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

/** '/pricing' -> '/aipricing/pricing' (no-op at the root, for absolute URLs and for already-prefixed paths). */
export function withBase(path) {
  if (!BASE || typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return path;
  if (path === BASE || path.startsWith(BASE + '/') || path.startsWith(BASE + '?') || path.startsWith(BASE + '#')) return path;
  return BASE + path;
}

/** '/aipricing/pricing' -> '/pricing' */
export function stripBase(pathname) {
  if (!BASE) return pathname;
  if (pathname === BASE) return '/';
  return pathname.startsWith(BASE + '/') ? pathname.slice(BASE.length) : pathname;
}
