import 'server-only';
import { cache } from 'react';
import { db } from '@/lib/db';
import type { UserProfile } from '@/types/payday';

export const getCurrentUser = cache(async (): Promise<UserProfile | null> => {
  try {
    const res = await db.fetchRaw('auth/me');
    if (!res.ok) return null;
    return (await res.json()) as UserProfile;
  } catch {
    return null;
  }
});
