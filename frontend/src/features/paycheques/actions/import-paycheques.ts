'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { actionError } from '@/lib/action-error';
import { SESSION_EXPIRED_MESSAGE } from '@/lib/auth-redirect';
import { db } from '@/lib/db';
import type { ActionState } from '@/types/payday';
import { importRowsSchema, type ParsedRow } from '../schemas/import-schema';

export interface PaychequeImportResult {
  ok: boolean;
  imported_count: number;
  skipped_duplicates: number;
  created_sources: number;
  error_count: number;
  errors: Array<{ row: number; error: string }>;
  import_log_id?: number | null;
}

export async function importPaychequesAction(input: {
  rows: ParsedRow[];
  auto_create_sources: boolean;
  parse_log_id?: number | null;
}): Promise<ActionState<PaychequeImportResult>> {
  const parsed = importRowsSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Fix the flagged rows.' };
  }

  try {
    const result = await db.request<PaychequeImportResult>(
      'POST',
      'paycheques/import',
      parsed.data
    );
    revalidatePath('/', 'layout');
    return { success: true, data: result };
  } catch (err) {
    return actionError(err, 'Import failed. Try again.');
  }
}

export type UndoImportBatchResult =
  | ActionState<{ deleted_count: number }>
  | { success: false; error: string; completedSplitCount: number };

export async function undoImportBatchAction(
  logId: number,
  force = false
): Promise<UndoImportBatchResult> {
  const parsed = z.number().int().positive().safeParse(logId);
  if (!parsed.success) return { success: false, error: 'Invalid import batch' };

  try {
    // fetchRaw keeps the 409 body; db.request would drop completed_split_count.
    const res = await db.fetchRaw(
      `paycheques/import-batches/${parsed.data}${force ? '?force=true' : ''}`,
      { method: 'DELETE' }
    );
    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      deleted_count?: number;
      completed_split_count?: number;
    };
    if (res.status === 401) {
      return { success: false, error: data.error || SESSION_EXPIRED_MESSAGE, sessionExpired: true };
    }
    if (res.status === 409) {
      return {
        success: false,
        error: data.error || 'Some transfers from this import are already marked moved.',
        completedSplitCount: data.completed_split_count ?? 0,
      };
    }
    if (!res.ok) {
      return { success: false, error: data.error || `Couldn't undo the import (${res.status}).` };
    }
    revalidatePath('/', 'layout');
    return { success: true, data: { deleted_count: data.deleted_count ?? 0 } };
  } catch (err) {
    return actionError(err, "Couldn't undo the import. Try again.");
  }
}
