import { redirect } from 'next/navigation';
import { AuthCard } from '@/features/auth';
import {
  DEFAULT_AUTH_PROVIDERS,
  getAuthProviders,
} from '@/features/auth/services/get-auth-providers';
import { getCurrentUser } from '@/features/auth/services/get-current-user';
import { sanitizeNextPath } from '@/lib/auth-redirect';
import { BackendUnavailableError } from '@/lib/errors';
import type { AuthProviders, UserProfile } from '@/types/payday';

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
  searchParams: Promise<{ oauth_error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next);

  let user: UserProfile | null = null;
  let providers: AuthProviders = DEFAULT_AUTH_PROVIDERS;
  let serverError = '';

  try {
    [user, providers] = await Promise.all([getCurrentUser(), getAuthProviders()]);
  } catch (err) {
    if (err instanceof BackendUnavailableError) {
      serverError = "ChequeMate can't reach its server. Try again.";
    } else {
      throw err;
    }
  }

  if (user) {
    if (nextPath !== '/') redirect(nextPath);
    redirect(user.role === 'ADMIN' && !user.impersonated_by ? '/admin' : '/');
  }

  const initialError =
    serverError ||
    (params.oauth_error
      ? (OAUTH_ERROR_MESSAGES[params.oauth_error] ?? OAUTH_ERROR_MESSAGES.failed)
      : undefined);

  return (
    <AuthCard
      mode="login"
      demoEnabled={providers.demo_login}
      providers={providers}
      initialError={initialError}
      nextPath={nextPath}
    />
  );
}
