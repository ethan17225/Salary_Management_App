import 'server-only';
import { cache } from 'react';
import { db } from '@/lib/db';
import type { SystemUserSummary } from '../types/system-types';

export const getSystemUsers = cache(async (): Promise<SystemUserSummary[]> => {
  return db.get<SystemUserSummary[]>('system/users');
});
