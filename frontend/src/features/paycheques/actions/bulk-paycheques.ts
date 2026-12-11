'use server';

import { revalidatePath } from 'next/cache';
import { actionError } from '@/lib/action-error';
import { db } from '@/lib/db';
import type { ActionState } from '@/types/payday';
import { bulkPaychequesSchema } from '../schemas/paycheque-schema';

export async function bulkPaychequesAction(
  rawInput: unknown
): Promise<ActionState<{ affected_count: number; splits_stale_count: number }>> {
  const parsed = bulkPaychequesSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Invalid selection' };
  }

  try {
    const res = await db.request<{ affected_count: number; splits_stale_count: number }>(
      'POST',
      'paycheques/bulk',
      parsed.data
    );
    revalidatePath('/', 'layout');
    return {
      success: true,
      data: { affected_count: res.affected_count, splits_stale_count: res.splits_stale_count },
    };
  } catch (err) {
    return actionError(err, 'Bulk update failed. Try again.');
  }
}
