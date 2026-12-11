'use server';

import { revalidatePath } from 'next/cache';
import { actionError } from '@/lib/action-error';
import { db } from '@/lib/db';
import type { ActionState } from '@/types/payday';
import { deleteAliasSchema, mergeSourceSchema } from '../schemas/source-schema';

export interface SourceMergeResult {
  moved_count: number;
  alias_count: number;
  splits_stale_count: number;
}

export async function mergeSourceAction(
  rawInput: unknown
): Promise<ActionState<SourceMergeResult>> {
  const parsed = mergeSourceSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Invalid merge' };
  }
  const { id, ...body } = parsed.data;
  try {
    const res = await db.request<SourceMergeResult>('POST', `sources/${id}/merge`, body);
    revalidatePath('/', 'layout');
    return { success: true, data: res };
  } catch (err) {
    return actionError(err, "Couldn't merge these sources. Try again.");
  }
}

export async function deleteSourceAliasAction(rawInput: unknown): Promise<ActionState> {
  const parsed = deleteAliasSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Invalid import name' };
  }
  try {
    await db.request('DELETE', `sources/aliases/${parsed.data.id}`);
    return { success: true };
  } catch (err) {
    return actionError(err, "Couldn't remove this import name. Try again.");
  }
}
