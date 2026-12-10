'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { actionError } from '@/lib/action-error';
import { db } from '@/lib/db';
import type { ActionState, PaychequeSplit } from '@/types/payday';

const positiveIdSchema = z.number().int().positive('Invalid paycheque ID');

const toggleSplitSchema = z.object({
  paychequeId: z.number().int().positive('Invalid paycheque ID'),
  splitId: z.number().int().positive('Invalid split ID'),
  completed: z.boolean(),
});

const bulkCompleteSplitsSchema = z.object({
  splitIds: z.array(z.number().int().positive()).min(1, 'Select at least one split').max(500),
  completed: z.boolean(),
});

export async function backfillSplitsAction(): Promise<
  ActionState<{ backfilled_count: number }>
> {
  try {
    const result = await db.request<{ ok: boolean; backfilled_count: number }>(
      'POST',
      'paycheques/splits/backfill',
      {}
    );
    revalidatePath('/', 'layout');
    return { success: true, data: { backfilled_count: result.backfilled_count } };
  } catch (err) {
    return actionError(err, 'Failed to freeze past splits');
  }
}

export async function recalculatePaychequeSplitsAction(
  paychequeId: number
): Promise<ActionState<{ splits: PaychequeSplit[] }>> {
  const parsed = positiveIdSchema.safeParse(paychequeId);
  if (!parsed.success) {
    return { success: false, error: 'Invalid paycheque ID' };
  }
  try {
    const splits = await db.request<PaychequeSplit[]>(
      'POST',
      `paycheques/${parsed.data}/splits/recalculate`,
      {}
    );
    revalidatePath('/', 'layout');
    return { success: true, data: { splits } };
  } catch (err) {
    return actionError(err, 'Failed to recalculate splits');
  }
}

export async function toggleSplitCompletedAction(
  paychequeId: number,
  splitId: number,
  completed: boolean
): Promise<ActionState<{ split: PaychequeSplit }>> {
  const parsed = toggleSplitSchema.safeParse({ paychequeId, splitId, completed });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Invalid split update',
    };
  }
  try {
    const split = await db.request<PaychequeSplit>(
      'PATCH',
      `paycheques/${parsed.data.paychequeId}/splits/${parsed.data.splitId}`,
      { completed: parsed.data.completed }
    );
    revalidatePath('/', 'layout');
    return { success: true, data: { split } };
  } catch (err) {
    return actionError(err, 'Failed to update split');
  }
}

export async function bulkCompleteSplitsAction(
  splitIds: number[],
  completed: boolean
): Promise<ActionState<{ updated_count: number; splits: PaychequeSplit[] }>> {
  const parsed = bulkCompleteSplitsSchema.safeParse({ splitIds, completed });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Invalid split batch',
    };
  }
  try {
    const res = await db.request<{
      ok: boolean;
      updated_count: number;
      splits: PaychequeSplit[];
    }>('POST', 'paycheques/splits/complete', {
      split_ids: parsed.data.splitIds,
      completed: parsed.data.completed,
    });
    revalidatePath('/', 'layout');
    return {
      success: true,
      data: { updated_count: res.updated_count, splits: res.splits },
    };
  } catch (err) {
    return actionError(err, 'Failed to update splits');
  }
}
