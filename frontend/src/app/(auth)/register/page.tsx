import { redirect } from 'next/navigation';
import { AuthCard } from '@/features/auth';
import {
  DEFAULT_AUTH_PROVIDERS,
  getAuthProviders,
} from '@/features/auth/services/get-auth-providers';
import { getCurrentUser } from '@/features/auth/services/get-current-user';
import { OAUTH_ERROR_MESSAGES } from '@/features/auth/oauth-errors';
import { BackendUnavailableError } from '@/lib/errors';
import type { AuthProviders, UserProfile } from '@/types/payday';

export const dynamic = 'force-dynamic';

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ oauth_error?: string }>;
}) {
  const { oauth_error: oauthError } = await searchParams;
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
    redirect(user.role === 'ADMIN' && !user.impersonated_by ? '/admin' : '/');
  }

  const initialError =
    serverError ||
    (oauthError ? (OAUTH_ERROR_MESSAGES[oauthError] ?? OAUTH_ERROR_MESSAGES.failed) : undefined);

  return <AuthCard mode="register" providers={providers} initialError={initialError} />;
}
