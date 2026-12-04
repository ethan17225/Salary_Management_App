import 'server-only';
import { cache } from 'react';
import { db } from '@/lib/db';
import type { AuthProviders } from '@/types/payday';

const DEFAULT_PROVIDERS: AuthProviders = {
  google: false,
  demo_login: false,
  allow_registration: true,
  maintenance_mode: false,
  maintenance_message: '',
};

export const getAuthProviders = cache(async (): Promise<AuthProviders> => {
  try {
    const res = await db.fetchRaw('auth/providers');
    if (!res.ok) return DEFAULT_PROVIDERS;
    const data = (await res.json()) as Partial<AuthProviders>;
    return {
      google: Boolean(data.google),
      demo_login: Boolean(data.demo_login),
      allow_registration: data.allow_registration !== false,
      maintenance_mode: Boolean(data.maintenance_mode),
      maintenance_message: String(data.maintenance_message ?? ''),
    };
  } catch {
    return DEFAULT_PROVIDERS;
  }
});
