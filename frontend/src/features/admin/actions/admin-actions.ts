'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import type { ActionState } from '@/types/payday';
import { updateAdminConfigSchema } from '../schemas/admin-schemas';
import type { AdminAppConfigResponse } from '../types/admin-types';

function revalidateAdminAll() {
  revalidatePath('/admin');
  revalidatePath('/admin/controls');
  revalidatePath('/admin/inspector');
  revalidatePath('/admin/audit');
  revalidatePath('/', 'layout');
}

export async function updateAdminConfigAction(
  rawInput: unknown
): Promise<ActionState<AdminAppConfigResponse>> {
  const parsed = updateAdminConfigSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Check configuration settings.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const data = await db.request<AdminAppConfigResponse>('PUT', 'admin/config', parsed.data);
    revalidateAdminAll();
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not update app controls.',
    };
  }
}

export async function resetAdminConfigAction(): Promise<ActionState<AdminAppConfigResponse>> {
  try {
    const data = await db.request<AdminAppConfigResponse>('POST', 'admin/config/reset');
    revalidateAdminAll();
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not reset app controls.',
    };
  }
}

export async function revokeAllNonAdminSessionsAction(): Promise<
  ActionState<{ revoked_users_count: number }>
> {
  try {
    const data = await db.request<{ ok: boolean; revoked_users_count: number }>(
      'POST',
      'admin/sessions/revoke-all'
    );
    revalidateAdminAll();
    return { success: true, data: { revoked_users_count: data.revoked_users_count } };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not revoke sessions.',
    };
  }
}

export async function adminDeletePaychequeAction(
  userId: number,
  paychequeId: number
): Promise<ActionState> {
  try {
    await db.request('DELETE', `admin/users/${userId}/paycheques/${paychequeId}`);
    revalidatePath('/admin/inspector');
    revalidatePath('/admin');
    revalidatePath('/admin/audit');
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not delete paycheque.',
    };
  }
}

export async function adminDeleteSourceAction(
  userId: number,
  sourceId: number
): Promise<ActionState> {
  try {
    await db.request('DELETE', `admin/users/${userId}/sources/${sourceId}`);
    revalidatePath('/admin/inspector');
    revalidatePath('/admin');
    revalidatePath('/admin/audit');
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not delete source.',
    };
  }
}

export async function adminDeleteAllocationAction(
  userId: number,
  ruleId: number
): Promise<ActionState> {
  try {
    await db.request('DELETE', `admin/users/${userId}/allocation-rules/${ruleId}`);
    revalidatePath('/admin/inspector');
    revalidatePath('/admin');
    revalidatePath('/admin/audit');
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not delete allocation rule.',
    };
  }
}

export async function adminClearUserLogsAction(
  userId: number
): Promise<ActionState<{ deleted_import_logs: number; deleted_batch_logs: number }>> {
  try {
    const data = await db.request<{
      ok: boolean;
      deleted_import_logs: number;
      deleted_batch_logs: number;
    }>('POST', `admin/users/${userId}/clear-logs`);
    revalidatePath('/admin/inspector');
    revalidatePath('/system/import-logs');
    revalidatePath('/system/batch-logs');
    revalidatePath('/admin');
    revalidatePath('/admin/audit');
    return {
      success: true,
      data: {
        deleted_import_logs: data.deleted_import_logs,
        deleted_batch_logs: data.deleted_batch_logs,
      },
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not clear logs.',
    };
  }
}
