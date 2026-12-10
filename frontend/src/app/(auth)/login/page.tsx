import { redirect } from 'next/navigation';
import { AuthCard } from '@/features/auth';
import {
  DEFAULT_AUTH_PROVIDERS,
  getAuthProviders,
} from '@/features/auth/services/get-auth-providers';
import { getCurrentUser } from '@/features/auth/services/get-current-user';
import { OAUTH_ERROR_MESSAGES } from '@/features/auth/oauth-errors';
import { sanitizeNextPath } from '@/lib/auth-redirect';
import { BackendUnavailableError } from '@/lib/errors';
import type { AuthProviders, UserProfile } from '@/types/payday';

export const dynamic = 'force-dynamic';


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
