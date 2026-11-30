import { redirect } from 'next/navigation';
import { AuthCard } from '@/features/auth';
import { getCurrentUser } from '@/features/auth/services/get-current-user';

export const dynamic = 'force-dynamic';

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect('/');
  }
  return <AuthCard mode="register" />;
}
