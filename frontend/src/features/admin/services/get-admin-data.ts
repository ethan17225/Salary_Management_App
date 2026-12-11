import 'server-only';
import { cache } from 'react';
import { db } from '@/lib/db';
import type {
  AdminAppConfigResponse,
  AdminOverview,
  AdminUserWorkspace,
  AuditLogEntry,
} from '../types/admin-types';

export const getAdminOverview = cache(async (): Promise<AdminOverview> => {
  return db.get<AdminOverview>('admin/overview');
});

export const getAdminConfig = cache(async (): Promise<AdminAppConfigResponse> => {
  return db.get<AdminAppConfigResponse>('admin/config');
});

export const getAdminUserWorkspace = cache(
  async (userId: number): Promise<AdminUserWorkspace | null> => {
    return db.getOptional<AdminUserWorkspace>(`admin/users/${userId}/workspace`);
  }
);

export const getAdminAuditLogs = cache(
  async (params?: {
    limit?: number;
    action?: string;
    targetType?: string;
    q?: string;
  }): Promise<AuditLogEntry[]> => {
    const qs = new URLSearchParams();
    qs.set('limit', String(params?.limit ?? 200));
    if (params?.action) qs.set('action', params.action);
    if (params?.targetType) qs.set('target_type', params.targetType);
    if (params?.q) qs.set('q', params.q);
    return db.get<AuditLogEntry[]>(`admin/audit-logs?${qs.toString()}`);
  }
);
