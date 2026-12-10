'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { actionError } from '@/lib/action-error';
import { db } from '@/lib/db';
import type { ActionState, PaychequeSplit } from '@/types/payday';

const positiveIdSchema = z.number().int().positive('Invalid paycheque ID');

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
