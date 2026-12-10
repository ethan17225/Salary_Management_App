import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/features/auth/services/get-current-user';
import { loginHrefWithNext } from '@/lib/auth-redirect';
import type { UserProfile } from '@/types/payday';

export async function requireDeveloperPage(): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) {
    let target = '/login';
    try {
      const hdrs = await headers();
      target = loginHrefWithNext(hdrs.get('x-pathname'));
    } catch {
      // fallback
    }
    redirect(target);
  }
  if (user.role !== 'DEVELOPER' && user.role !== 'ADMIN') {
    redirect('/');
  }
  return user;
}
