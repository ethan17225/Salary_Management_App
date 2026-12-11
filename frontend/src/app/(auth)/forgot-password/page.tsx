import { notFound } from 'next/navigation';
import { PasswordResetCard } from '@/features/auth/components/password-reset-card';
import { getAuthProviders } from '@/features/auth/services/get-auth-providers';

export const dynamic = 'force-dynamic';

export default async function ForgotPasswordPage() {
  const providers = await getAuthProviders().catch(() => null);
  if (!providers?.password_reset) notFound();
  return <PasswordResetCard mode="forgot" />;
}
