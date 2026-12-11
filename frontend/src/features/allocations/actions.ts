'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { actionError } from '@/lib/action-error';
import { db } from '@/lib/db';
import {
  allocationPresetSchema,
  allocationRuleSaveSchema,
  batchAllocationRulesSchema,
  restoreAllocationRulesSchema,
} from './schemas';
import type { ActionState } from '@/types/payday';

const idSchema = z.coerce.number().int().positive();

// Integer cents/bps at the trust boundary; the backend re-validates.
function toAmountFields(r: {
  percentage?: number | null;
  fixed_amount?: number | null;
  source_id?: number | null;
}) {
  return {
    weight_bps: r.fixed_amount == null ? Math.round((r.percentage ?? 0) * 100) : null,
    fixed_cents: r.fixed_amount == null ? null : Math.round(r.fixed_amount * 100),
    source_id: r.source_id ?? null,
  };
}

export async function saveAllocationRuleAction(
  rawInput: unknown
): Promise<ActionState<{ id?: number }>> {
  const parsed = allocationRuleSaveSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Invalid allocation rule',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { id, name, category, color, sort_order, active } = parsed.data;

  try {
    const res = await db.request<{ id?: number }>(
      id ? 'PUT' : 'POST',
      id ? `allocations/${id}` : 'allocations',
      {
        name,
        category,
        ...toAmountFields(parsed.data),
        color,
        sort_order,
        active: active ? 1 : 0,
      }
    );
    revalidatePath('/', 'layout');
    return { success: true, data: { id: res.id ?? id } };
  } catch (err) {
    return actionError(err, 'Failed to save allocation rule');
  }
}

export async function deleteAllocationRuleAction(id: number): Promise<ActionState> {
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return { success: false, error: 'Invalid allocation rule ID.' };
  }
  try {
    await db.request('DELETE', `allocations/${parsedId.data}`);
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (err) {
    return actionError(err, 'Failed to delete allocation rule');
  }
}

export async function applyAllocationPresetAction(
  rawPreset: unknown
): Promise<ActionState<{ count: number }>> {
  const payload = typeof rawPreset === 'string' ? { preset: rawPreset } : rawPreset;
  const parsed = allocationPresetSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Invalid preset',
    };
  }

  try {
    const res = await db.request<{ count: number }>('POST', 'allocations/presets', {
      preset: parsed.data.preset,
    });
    revalidatePath('/', 'layout');
    return { success: true, data: { count: res.count } };
  } catch (err) {
    return actionError(err, 'Failed to apply preset');
  }
}

export async function batchUpdateAllocationsAction(
  rawInput: unknown
): Promise<ActionState<{ count: number }>> {
  const parsed = batchAllocationRulesSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Invalid allocation split',
    };
  }

  try {
    const res = await db.request<{ allocations: unknown[] }>('PUT', 'allocations/batch', {
      rules: parsed.data.rules.map((r) => ({
        id: r.id,
        weight_bps: r.fixed_amount == null ? Math.round((r.percentage ?? 0) * 100) : null,
        fixed_cents: r.fixed_amount == null ? null : Math.round(r.fixed_amount * 100),
        active: r.active ? 1 : 0,
        sort_order: r.sort_order,
      })),
    });
    revalidatePath('/', 'layout');
    return { success: true, data: { count: res.allocations?.length ?? parsed.data.rules.length } };
  } catch (err) {
    return actionError(err, 'Failed to save split changes');
  }
}

export async function restoreAllocationRulesAction(
  rawInput: unknown
): Promise<ActionState<{ count: number }>> {
  const parsed = restoreAllocationRulesSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Invalid allocation restore data',
    };
  }

  try {
    const res = await db.request<{ allocations: unknown[] }>('POST', 'allocations/restore', {
      rules: parsed.data.rules.map((r) => ({
        name: r.name,
        category: r.category,
        ...toAmountFields(r),
        color: r.color,
        sort_order: r.sort_order,
        active: r.active ? 1 : 0,
      })),
    });
    revalidatePath('/', 'layout');
    return { success: true, data: { count: res.allocations?.length ?? parsed.data.rules.length } };
  } catch (err) {
    return actionError(err, 'Failed to restore previous buckets');
  }
}

