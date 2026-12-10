import 'server-only';
import { cache } from 'react';
import { db } from '@/lib/db';
import { BackendUnavailableError } from '@/lib/errors';
import type { AuthProviders } from '@/types/payday';

export const DEFAULT_AUTH_PROVIDERS: AuthProviders = {
  google: false,
  password_reset: false,
  demo_login: false,
  allow_registration: true,
  maintenance_mode: false,
  maintenance_message: '',
};

export const getAuthProviders = cache(async (): Promise<AuthProviders> => {
  let res: Response;
  try {
    res = await db.fetchRaw('auth/providers');
  } catch (err) {
    throw new BackendUnavailableError(
      err instanceof Error ? err.message : "ChequeMate can't reach its server. Try again."
    );
  }
  if (!res.ok) {
    throw new BackendUnavailableError(`ChequeMate server returned ${res.status}. Try again.`);
  }
  const data = (await res.json()) as Partial<AuthProviders>;
  return {
    google: Boolean(data.google),
    password_reset: Boolean(data.password_reset),
    demo_login: Boolean(data.demo_login),
    allow_registration: data.allow_registration !== false,
    maintenance_mode: Boolean(data.maintenance_mode),
    maintenance_message: String(data.maintenance_message ?? ''),
  };
});
