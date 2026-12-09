'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/lib/db';
import type { ActionState } from '@/types/payday';
import {
  batchLogCreateSchema,
  batchLogUpdateSchema,
  pruneBatchLogsSchema,
} from '../schemas/benchmark-schema';
import type { BenchmarkRunSummary } from '../types/benchmark-types';

const idSchema = z.coerce.number().int().positive();

function revalidateBatchPaths(runId?: number) {
  revalidatePath('/system/batch-logs');
  revalidatePath('/system/import-logs');
  if (runId) revalidatePath(`/system/batch-logs/${runId}`);
  revalidatePath('/admin');
  revalidatePath('/admin/audit');
}

export async function createBatchLogAction(
  rawInput: unknown
): Promise<ActionState<BenchmarkRunSummary>> {
  const parsed = batchLogCreateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Check the batch log fields.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const data = await db.request<BenchmarkRunSummary>('POST', 'benchmarks', parsed.data);
    revalidateBatchPaths(data.id);
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not create batch log.',
    };
  }
}

export async function updateBatchLogAction(
  runId: number,
  rawInput: unknown
): Promise<ActionState<BenchmarkRunSummary>> {
  const rid = idSchema.safeParse(runId);
  if (!rid.success) {
    return { success: false, error: 'Invalid batch log ID.' };
  }
  const parsed = batchLogUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Check the batch log fields.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const data = await db.request<BenchmarkRunSummary>(
      'PUT',
      `benchmarks/${rid.data}`,
      parsed.data
    );
    revalidateBatchPaths(rid.data);
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not update batch log.',
    };
  }
}

export async function deleteBatchLogAction(runId: number): Promise<ActionState> {
  const rid = idSchema.safeParse(runId);
  if (!rid.success) {
    return { success: false, error: 'Invalid batch log ID.' };
  }
  try {
    await db.request('DELETE', `benchmarks/${rid.data}`);
    revalidateBatchPaths(rid.data);
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not delete batch log.',
    };
  }
}

export async function pruneBatchLogsAction(
  rawInput: unknown
): Promise<ActionState<{ deleted_count: number }>> {
  const parsed = pruneBatchLogsSchema.safeParse(rawInput);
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
      'benchmarks/prune',
      parsed.data
    );
    revalidateBatchPaths();
    return { success: true, data: { deleted_count: data.deleted_count } };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not prune batch logs.',
    };
  }
}
