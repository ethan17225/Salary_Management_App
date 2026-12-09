'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { db, SESSION_COOKIE_MAX_AGE_SECONDS, SESSION_COOKIE_NAME } from '@/lib/db';
import { env } from '@/lib/env';
import type { ActionState, UserProfile } from '@/types/payday';
import { createSystemUserSchema, updateSystemUserSchema } from '../schemas/system-schemas';
import type { SystemUserSummary } from '../types/system-types';

const idSchema = z.coerce.number().int().positive();

function revalidateSystemUsers() {
  revalidatePath('/system/users');
  revalidatePath('/system/import-logs');
  revalidatePath('/system/batch-logs');
  revalidatePath('/admin');
  revalidatePath('/admin/inspector');
  revalidatePath('/admin/audit');
}

export async function createSystemUserAction(
  rawInput: unknown
): Promise<ActionState<SystemUserSummary>> {
  const parsed = createSystemUserSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Check user fields.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const data = await db.request<SystemUserSummary>('POST', 'system/users', parsed.data);
    revalidateSystemUsers();
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not create user.',
    };
  }
}

export async function updateSystemUserAction(
  userId: number,
  rawInput: unknown
): Promise<ActionState<SystemUserSummary>> {
  const uid = idSchema.safeParse(userId);
  if (!uid.success) {
    return { success: false, error: 'Invalid user ID.' };
  }
  const parsed = updateSystemUserSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Check user fields.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const data = await db.request<SystemUserSummary>('PUT', `system/users/${uid.data}`, {
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role,
      is_active: parsed.data.is_active,
      new_password: parsed.data.new_password || null,
    });
    revalidateSystemUsers();
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not update user.',
    };
  }
}

export async function revokeUserSessionsAction(
  userId: number
): Promise<ActionState<SystemUserSummary>> {
  const uid = idSchema.safeParse(userId);
  if (!uid.success) {
    return { success: false, error: 'Invalid user ID.' };
  }
  try {
    const data = await db.request<SystemUserSummary>(
      'POST',
      `system/users/${uid.data}/revoke-sessions`
    );
    revalidateSystemUsers();
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not revoke sessions.',
    };
  }
}

export async function deleteSystemUserAction(userId: number): Promise<ActionState> {
  const uid = idSchema.safeParse(userId);
  if (!uid.success) {
    return { success: false, error: 'Invalid user ID.' };
  }
  try {
    await db.request('DELETE', `system/users/${uid.data}`);
    revalidateSystemUsers();
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not delete user.',
    };
  }
}

export async function impersonateUserAction(
  userId: number
): Promise<ActionState<UserProfile>> {
  const uid = idSchema.safeParse(userId);
  if (!uid.success) {
    return { success: false, error: 'Invalid user ID.' };
  }
  try {
    const res = await db.request<{ user: UserProfile; token: string }>(
      'POST',
      `system/users/${uid.data}/impersonate`
    );
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, res.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.AUTH_COOKIE_SECURE === 'true',
      path: '/',
      maxAge: Math.min(SESSION_COOKIE_MAX_AGE_SECONDS, 60 * 60 * 2),
    });
    revalidatePath('/', 'layout');
    return { success: true, data: res.user };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Could not impersonate user.',
    };
  }
}
