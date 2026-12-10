export const SESSION_EXPIRED_MESSAGE = 'Your session ended. Sign in again.';

export function sanitizeNextPath(next: string | null | undefined): string {
  if (!next) return '/';
  const trimmed = next.trim();
  if (!trimmed.startsWith('/')) return '/';
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return '/';
  if (/[\r\n\0]/.test(trimmed)) return '/';
  const pathOnly = trimmed.split(/[?#]/)[0];
  if (pathOnly === '/login' || pathOnly === '/register') return '/';
  return trimmed;
}

export function loginHrefWithNext(nextPath: string | null | undefined): string {
  const safe = sanitizeNextPath(nextPath);
  return safe === '/' ? '/login' : `/login?next=${encodeURIComponent(safe)}`;
}
