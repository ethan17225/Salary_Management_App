import 'server-only';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/features/auth/services/get-current-user';
import { getLoginRedirectTarget } from '@/lib/db';
import type { UserProfile } from '@/types/payday';

export function isPureAdmin(user: UserProfile | null | undefined): boolean {
  return Boolean(user && user.role === 'ADMIN' && !user.impersonated_by);
}

export async function redirectIfPureAdmin(): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) redirect(await getLoginRedirectTarget());
  if (isPureAdmin(user)) redirect('/admin');
  return user!;
}

export async function requireAdminPage(): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) redirect(await getLoginRedirectTarget());
  if (!isPureAdmin(user)) redirect('/');
  return user!;
}
