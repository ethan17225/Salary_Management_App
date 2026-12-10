import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/features/auth/services/get-current-user';
import { loginHrefWithNext } from '@/lib/auth-redirect';
import type { UserProfile } from '@/types/payday';

async function redirectToLogin(): Promise<never> {
  let target = '/login';
  try {
    const hdrs = await headers();
    target = loginHrefWithNext(hdrs.get('x-pathname'));
  } catch {
    // fallback
  }
  redirect(target);
}

export function isPureAdmin(user: UserProfile | null | undefined): boolean {
  return Boolean(user && user.role === 'ADMIN' && !user.impersonated_by);
}

export async function redirectIfPureAdmin(): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) await redirectToLogin();
  if (isPureAdmin(user)) redirect('/admin');
  return user!;
}

export async function requireAdminPage(): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) await redirectToLogin();
  if (!isPureAdmin(user)) redirect('/');
  return user!;
}
