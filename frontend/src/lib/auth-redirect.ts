export const SESSION_EXPIRED_MESSAGE = 'Your session ended. Sign in again.';

export function sanitizeNextPath(next: string | null | undefined): string {
  if (!next) return '/';
  const trimmed = next.trim();
  // Block C0/DEL control chars (including %09 tab) and backslashes that WHATWG URL strips/normalizes.
  if (!trimmed.startsWith('/') || /[\x00-\x1f\x7f\\]/.test(trimmed)) return '/';
  if (trimmed.startsWith('//')) return '/';
  let parsed: URL;
  try {
    parsed = new URL(trimmed, 'http://localhost');
  } catch {
    return '/';
  }
  if (parsed.origin !== 'http://localhost') return '/';
  if (
    parsed.pathname === '/login' ||
    parsed.pathname === '/register' ||
    parsed.pathname === '/forgot-password' ||
    parsed.pathname === '/reset-password'
  ) {
    return '/';
  }
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

export function loginHrefWithNext(nextPath: string | null | undefined): string {
  const safe = sanitizeNextPath(nextPath);
  return safe === '/' ? '/login' : `/login?next=${encodeURIComponent(safe)}`;
}
