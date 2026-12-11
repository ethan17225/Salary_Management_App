import 'server-only';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/features/auth/services/get-current-user';
import { getLoginRedirectTarget } from '@/lib/db';
import type { UserProfile } from '@/types/payday';

export async function requireDeveloperPage(): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(await getLoginRedirectTarget());
  }
  if (user.role !== 'DEVELOPER' && user.role !== 'ADMIN') {
    redirect('/');
  }
  return user;
}
