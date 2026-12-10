import 'server-only';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { loginHrefWithNext, SESSION_EXPIRED_MESSAGE } from '@/lib/auth-redirect';
import { env } from '@/lib/env';
import { BackendUnavailableError, SessionExpiredError } from '@/lib/errors';
import type { PaydayState } from '@/types/payday';

export async function getLoginRedirectTarget(): Promise<string> {
  try {
    const hdrs = await headers();
    return loginHrefWithNext(hdrs.get('x-pathname'));
  } catch {
    return '/login';
  }
}

export const SESSION_COOKIE_NAME = 'payday_session';
export const SESSION_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export async function setSessionCookie(
  token: string,
  options?: { rememberMe?: boolean; maxAge?: number }
): Promise<void> {
  const cookieStore = await cookies();
  const maxAge =
    options?.maxAge ?? (options?.rememberMe ? SESSION_COOKIE_MAX_AGE_SECONDS : undefined);
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.AUTH_COOKIE_SECURE === 'true',
    path: '/',
    ...(maxAge !== undefined ? { maxAge } : {}),
  });
}

const FALLBACK_URLS = Array.from(
  new Set([env.BACKEND_URL, 'http://127.0.0.1:8001', 'http://127.0.0.1:8000'])
);

async function fetchBackend(path: string, init?: RequestInit): Promise<Response> {
  const urls = process.env.BACKEND_URL ? [env.BACKEND_URL] : FALLBACK_URLS;
  const headers = new Headers(init?.headers);

  if (!headers.has('authorization') && !headers.has('cookie')) {
    try {
      const cookieStore = await cookies();
      const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    } catch {
      // Called outside a request scope (e.g., build-time)
    }
  }

  for (const baseUrl of urls) {
    try {
      const res = await fetch(`${baseUrl}/api/${path}`, {
        ...init,
        headers,
        cache: 'no-store',
      });
      if (res.status === 404 && !process.env.BACKEND_URL && baseUrl !== urls.at(-1)) {
        continue;
      }
      return res;
    } catch {
      // Try next fallback URL or throw BackendUnavailableError below.
    }
  }
  throw new BackendUnavailableError();
}

export const db = {
  fetchRaw: fetchBackend,

  getState: cache(async (): Promise<PaydayState> => {
    const res = await fetchBackend('state');
    if (res.status === 401) {
      redirect(await getLoginRedirectTarget());
    }
    if (res.status >= 500) {
      throw new BackendUnavailableError();
    }
    if (!res.ok) {
      throw new Error(`Failed to fetch ChequeMate state (${res.status})`);
    }
    return res.json() as Promise<PaydayState>;
  }),

  async get<T>(path: string): Promise<T> {
    const res = await fetchBackend(path);
    if (res.status === 401) {
      redirect(await getLoginRedirectTarget());
    }
    if (res.status === 403) {
      redirect('/');
    }
    if (res.status >= 500) {
      throw new BackendUnavailableError();
    }
    if (!res.ok) {
      throw new Error(`Failed to fetch ${path} (${res.status})`);
    }
    return res.json() as Promise<T>;
  },

  async getOptional<T>(path: string): Promise<T | null> {
    const res = await fetchBackend(path);
    if (res.status === 401) {
      redirect(await getLoginRedirectTarget());
    }
    if (res.status === 403) {
      redirect('/');
    }
    if (res.status === 404) return null;
    if (res.status >= 500) {
      throw new BackendUnavailableError();
    }
    if (!res.ok) {
      throw new Error(`Failed to fetch ${path} (${res.status})`);
    }
    return res.json() as Promise<T>;
  },

  async request<T = Record<string, unknown>>(
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    body?: Record<string, unknown>
  ): Promise<T> {
    const res = await fetchBackend(path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const payload = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (res.status === 401) {
      throw new SessionExpiredError(payload.error || SESSION_EXPIRED_MESSAGE);
    }
    if (!res.ok) {
      throw new Error(payload.error || `Request failed (${res.status})`);
    }
    return payload;
  },

  async proxy(path: string, req: Request): Promise<Response> {
    const qs = new URL(req.url).search;
    const headers = new Headers();
    for (const key of ['content-type', 'authorization', 'cookie']) {
      const value = req.headers.get(key);
      if (value) headers.set(key, value);
    }
    return fetchBackend(`${path}${qs}`, {
      method: req.method,
      headers,
      redirect: 'manual',
      // arrayBuffer keeps multipart file uploads byte-exact (text() would corrupt binaries)
      body: req.method === 'GET' || req.method === 'HEAD' ? undefined : await req.arrayBuffer(),
    });
  },
};
