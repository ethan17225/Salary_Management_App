import 'server-only';
import { cache } from 'react';
import { db } from '@/lib/db';
import type { PublicAppStatus } from '@/types/payday';

const DEFAULT_STATUS: PublicAppStatus = {
  maintenance_mode: false,
  maintenance_message: '',
  announcement_enabled: false,
  announcement_text: '',
  announcement_status: 'info',
  allow_registration: true,
  demo_login: false,
};

export const getPublicAppStatus = cache(async (): Promise<PublicAppStatus> => {
  try {
    const res = await db.fetchRaw('app-status');
    if (!res.ok) return DEFAULT_STATUS;
    const data = (await res.json()) as Partial<PublicAppStatus>;
    return {
      maintenance_mode: Boolean(data.maintenance_mode),
      maintenance_message: String(data.maintenance_message ?? ''),
      announcement_enabled: Boolean(data.announcement_enabled),
      announcement_text: String(data.announcement_text ?? ''),
      announcement_status:
        data.announcement_status === 'warning' ||
        data.announcement_status === 'error' ||
        data.announcement_status === 'success'
          ? data.announcement_status
          : 'info',
      allow_registration: data.allow_registration !== false,
      demo_login: Boolean(data.demo_login),
    };
  } catch {
    return DEFAULT_STATUS;
  }
});
