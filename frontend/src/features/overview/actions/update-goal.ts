'use server';

import { revalidatePath } from 'next/cache';
import { actionError } from '@/lib/action-error';
import { db } from '@/lib/db';
import { updateGoalSchema } from '../schemas/goal-schema';
import type { ActionState } from '@/types/payday';

export async function updateGoalAction(rawInput: unknown): Promise<ActionState> {
  const parsed = updateGoalSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Invalid goal input',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await db.request('PUT', 'settings', { goals: parsed.data.goals });
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (err) {
    return actionError(err, 'Failed to save goal');
  }
}

