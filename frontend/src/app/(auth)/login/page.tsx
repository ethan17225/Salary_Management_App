import { redirect } from 'next/navigation';
import { AuthCard } from '@/features/auth';
import { getAuthProviders } from '@/features/auth/services/get-auth-providers';
import { getCurrentUser } from '@/features/auth/services/get-current-user';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  cancelled: 'Sign-in was cancelled. Try again when ready.',
  not_configured: 'Social sign-in is not configured on this server.',
  suspended: 'Your account has been suspended. Contact an administrator.',
  registration_closed: 'New account registration is currently paused.',
  maintenance: 'ChequeMate is undergoing maintenance. Only administrators can sign in right now.',
  account_exists: 'An account with this email already exists. Sign in with your password.',
  failed: 'Could not complete social sign-in. Please try again.',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ oauth_error?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === 'ADMIN' && !user.impersonated_by ? '/admin' : '/');
  }
  const [providers, params] = await Promise.all([getAuthProviders(), searchParams]);
  const initialError = params.oauth_error
    ? (OAUTH_ERROR_MESSAGES[params.oauth_error] ?? OAUTH_ERROR_MESSAGES.failed)
    : undefined;

  return (
    <AuthCard
      mode="login"
      demoEnabled={env.ENABLE_DEMO_LOGIN === 'true' || providers.demo_login}
      providers={providers}
      initialError={initialError}
    />
  );
}
