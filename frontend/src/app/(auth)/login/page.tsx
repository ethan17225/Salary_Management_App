import { redirect } from 'next/navigation';
import { AuthCard } from '@/features/auth';
import { getAuthProviders } from '@/features/auth/services/get-auth-providers';
import { getCurrentUser } from '@/features/auth/services/get-current-user';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  cancelled: 'Sign-in was cancelled. Try again when ready.',
  not_configured: 'Social sign-in is not configured on this server.',
  failed: 'Could not complete social sign-in. Please try again.',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ oauth_error?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect('/');
  }
  const [providers, params] = await Promise.all([getAuthProviders(), searchParams]);
  const initialError = params.oauth_error
    ? (OAUTH_ERROR_MESSAGES[params.oauth_error] ?? OAUTH_ERROR_MESSAGES.failed)
    : undefined;

  return (
    <AuthCard
      mode="login"
      demoEnabled={env.ENABLE_DEMO_LOGIN === 'true'}
      providers={providers}
      initialError={initialError}
    />
  );
}
