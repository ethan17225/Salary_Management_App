import 'server-only';
import { cache } from 'react';
import { db } from '@/lib/db';
import { BackendUnavailableError } from '@/lib/errors';
import type { UserProfile } from '@/types/payday';

export const getCurrentUser = cache(async (): Promise<UserProfile | null> => {
  let res: Response;
  try {
    res = await db.fetchRaw('auth/me');
  } catch (err) {
    throw new BackendUnavailableError(
      err instanceof Error ? err.message : "ChequeMate can't reach its server. Try again."
    );
  }
  if (res.status === 401 || res.status === 403) {
    return null;
  }
  if (!res.ok) {
    throw new BackendUnavailableError(`ChequeMate server returned ${res.status}. Try again.`);
  }
  return (await res.json()) as UserProfile;
});
