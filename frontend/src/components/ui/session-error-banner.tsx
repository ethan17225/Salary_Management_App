'use client';

import Link from 'next/link';
import { Banner } from '@astryxdesign/core/Banner';
import { loginHrefWithNext } from '@/lib/auth-redirect';

export function SessionErrorBanner({
  error,
  sessionExpired = false,
}: {
  error: string;
  sessionExpired?: boolean;
}) {
  if (!error) return null;

  const loginHref =
    typeof window !== 'undefined'
      ? loginHrefWithNext(`${window.location.pathname}${window.location.search}`)
      : '/login';

  return (
    <Banner
      status="error"
      title={error}
      endContent={
        sessionExpired ? (
          <Link
            href={loginHref}
            className="text-[13px] font-semibold text-[var(--color-text-accent)] underline underline-offset-2 whitespace-nowrap"
          >
            Sign in again
          </Link>
        ) : undefined
      }
    />
  );
}
