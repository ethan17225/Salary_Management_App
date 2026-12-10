'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { actionError } from '@/lib/action-error';
import { db, SESSION_COOKIE_MAX_AGE_SECONDS, SESSION_COOKIE_NAME } from '@/lib/db';
import { env } from '@/lib/env';
import type { ActionState, UserProfile } from '@/types/payday';
import {
  currencySchema,
  deleteAccountSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from '../schemas/auth-schema';

export async function saveCurrencyAction(rawInput: unknown): Promise<ActionState> {
  const parsed = currencySchema.safeParse(rawInput);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Pick a currency' };
  }
  try {
    await db.request('PUT', 'settings/currency', { currency: parsed.data });
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (err) {
    return actionError(err, "Couldn't save your currency. Try again.");
  }
}

async function setSessionCookie(token: string, rememberMe = false): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.AUTH_COOKIE_SECURE === 'true',
    path: '/',
    ...(rememberMe ? { maxAge: SESSION_COOKIE_MAX_AGE_SECONDS } : {}),
  });
}

export async function loginAction(rawInput: unknown): Promise<ActionState<UserProfile>> {
  const parsed = loginSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Check your email and password.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const res = await db.request<{ user: UserProfile; token: string; remember_me?: boolean }>(
      'POST',
      'auth/login',
      parsed.data
    );
    await setSessionCookie(res.token, Boolean(res.remember_me));
    revalidatePath('/', 'layout');
    return { success: true, data: res.user };
  } catch (err) {
    return actionError(err, 'Sign in failed.');
  }
}

export async function registerAction(rawInput: unknown): Promise<ActionState<UserProfile>> {
  const parsed = registerSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Check your account details.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const res = await db.request<{ user: UserProfile; token: string }>(
      'POST',
      'auth/register',
      parsed.data
    );
    await setSessionCookie(res.token, Boolean(parsed.data.remember_me));
    revalidatePath('/', 'layout');
    return { success: true, data: res.user };
  } catch (err) {
    return actionError(err, 'Could not create account.');
  }
}

export async function demoLoginAction(): Promise<ActionState<UserProfile>> {
  try {
    const res = await db.request<{ user: UserProfile; token: string }>('POST', 'auth/demo');
    await setSessionCookie(res.token, false);
    revalidatePath('/', 'layout');
    return { success: true, data: res.user };
  } catch (err) {
    return actionError(err, 'Could not open demo account.');
  }
}

export async function forgotPasswordAction(rawInput: unknown): Promise<ActionState> {
  const parsed = forgotPasswordSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Enter your email' };
  }
  try {
    await db.request('POST', 'auth/forgot-password', parsed.data);
    return { success: true };
  } catch (err) {
    return actionError(err, "Couldn't send the reset email. Try again.");
  }
}

export async function resetPasswordAction(rawInput: unknown): Promise<ActionState> {
  const parsed = resetPasswordSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Check your new password' };
  }
  try {
    await db.request('POST', 'auth/reset-password', {
      token: parsed.data.token,
      new_password: parsed.data.new_password,
    });
    return { success: true };
  } catch (err) {
    return actionError(err, "Couldn't reset your password. Try again.");
  }
}

export async function unlinkGoogleAction(): Promise<ActionState> {
  try {
    await db.request('DELETE', 'auth/oauth/google');
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (err) {
    return actionError(err, "Couldn't disconnect Google. Try again.");
  }
}

export async function deleteAccountAction(rawInput: unknown): Promise<ActionState> {
  const parsed = deleteAccountSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || 'Confirm to delete.' };
  }
  try {
    await db.request('DELETE', 'auth/me', parsed.data);
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (err) {
    return actionError(err, "Couldn't delete your account. Try again.");
  }
}

export async function logoutAction(): Promise<ActionState> {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (err) {
    return actionError(err, 'Could not sign out.');
  }
}

export async function logoutAllDevicesAction(): Promise<ActionState> {
  try {
    await db.request('POST', 'auth/logout-all');
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (err) {
    return actionError(err, 'Could not sign out all devices.');
  }
}

export async function stopImpersonationAction(): Promise<ActionState<UserProfile>> {
  try {
    const res = await db.request<{ user: UserProfile; token: string }>(
      'POST',
      'auth/impersonation/stop'
    );
    await setSessionCookie(res.token, false);
    revalidatePath('/', 'layout');
    return { success: true, data: res.user };
  } catch (err) {
    return actionError(err, 'Could not restore your session.');
  }
}

export async function updateProfileAction(rawInput: unknown): Promise<ActionState<UserProfile>> {
  const parsed = updateProfileSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Check your account details.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const res = await db.request<{ user: UserProfile; token: string; remember_me?: boolean }>(
      'PUT',
      'auth/profile',
      {
        name: parsed.data.name,
        current_password: parsed.data.current_password || null,
        new_password: parsed.data.new_password || null,
      }
    );
    await setSessionCookie(res.token, Boolean(res.remember_me));
    revalidatePath('/', 'layout');
    return { success: true, data: res.user };
  } catch (err) {
    return actionError(err, 'Could not update account.');
  }
}
