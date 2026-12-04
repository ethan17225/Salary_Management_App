import { redirect } from 'next/navigation';
import { AuthCard } from '@/features/auth';
import { getAuthProviders } from '@/features/auth/services/get-auth-providers';
import { getCurrentUser } from '@/features/auth/services/get-current-user';

export const dynamic = 'force-dynamic';

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === 'ADMIN' && !user.impersonated_by ? '/admin' : '/');
  }
  const providers = await getAuthProviders();
  return <AuthCard mode="register" providers={providers} />;
}
