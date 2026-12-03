import 'server-only';
import { cache } from 'react';
import { db } from '@/lib/db';
import type { AuthProviders } from '@/types/payday';

const DEFAULT_PROVIDERS: AuthProviders = { google: false };

export const getAuthProviders = cache(async (): Promise<AuthProviders> => {
  try {
    const res = await db.fetchRaw('auth/providers');
    if (!res.ok) return DEFAULT_PROVIDERS;
    const data = (await res.json()) as Partial<AuthProviders>;
    return {
      google: Boolean(data.google),
    };
  } catch {
    return DEFAULT_PROVIDERS;
  }
});
