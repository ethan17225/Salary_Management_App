import { redirect } from 'next/navigation';
import { AuthCard } from '@/features/auth';
import { getCurrentUser } from '@/features/auth/services/get-current-user';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect('/');
  }
  return <AuthCard mode="login" demoEnabled={env.ENABLE_DEMO_LOGIN === 'true'} />;
}
