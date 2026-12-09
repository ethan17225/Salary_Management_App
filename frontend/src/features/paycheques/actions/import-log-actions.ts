'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/lib/db';
import type { ActionState } from '@/types/payday';
import {
  importLogCreateSchema,
  importLogUpdateSchema,
  pruneImportLogsSchema,
} from '../schemas/import-log-schema';
import type { ImportPipelineLogSummary } from '../types/import-log-types';

const idSchema = z.coerce.number().int().positive();

function revalidateLogPaths(logId?: number) {
  revalidatePath('/system/import-logs');
  if (logId) revalidatePath(`/system/import-logs/${logId}`);
  revalidatePath('/admin');
  revalidatePath('/admin/audit');
}

export async function createImportLogAction(
  rawInput: unknown
): Promise<ActionState<ImportPipelineLogSummary>> {
  const parsed = importLogCreateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Check the import log fields.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const data = await db.request<ImportPipelineLogSummary>(
      'POST',
      'paycheques/import-logs',
      parsed.data
    );
    revalidateLogPaths(data.id);
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not create import log.',
    };
  }
}

export async function updateImportLogAction(
  logId: number,
  rawInput: unknown
): Promise<ActionState<ImportPipelineLogSummary>> {
  const lid = idSchema.safeParse(logId);
  if (!lid.success) {
    return { success: false, error: 'Invalid import log ID.' };
  }
  const parsed = importLogUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Check the import log fields.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const data = await db.request<ImportPipelineLogSummary>(
      'PUT',
      `paycheques/import-logs/${lid.data}`,
      parsed.data
    );
    revalidateLogPaths(lid.data);
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not update import log.',
    };
  }
}

export async function deleteImportLogAction(logId: number): Promise<ActionState> {
  const lid = idSchema.safeParse(logId);
  if (!lid.success) {
    return { success: false, error: 'Invalid import log ID.' };
  }
  try {
    await db.request('DELETE', `paycheques/import-logs/${lid.data}`);
    revalidateLogPaths(lid.data);
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not delete import log.',
    };
  }
}

export async function pruneImportLogsAction(
  rawInput: unknown
): Promise<ActionState<{ deleted_count: number }>> {
  const parsed = pruneImportLogsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Check prune criteria.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const data = await db.request<{ ok: boolean; deleted_count: number }>(
      'POST',
      'paycheques/import-logs/prune',
      parsed.data
    );
    revalidateLogPaths();
    return { success: true, data: { deleted_count: data.deleted_count } };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not prune import logs.',
    };
  }
}
