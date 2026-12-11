'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { withYearQuery } from '@/lib/utils';

function BackToOverviewButton() {
  const searchParams = useSearchParams();
  const href = withYearQuery('/', searchParams.get('year'));
  return (
    <Link
      href={href}
      className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-[var(--radius-element,10px)] border border-[var(--color-border-emphasized)] bg-[var(--color-card)] text-[14px] font-medium text-[var(--color-ink)] no-underline transition-colors hover:bg-[var(--color-surface)]"
    >
      Back to Overview
    </Link>
  );
}

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isServerUnreachable =
    error.name === 'BackendUnavailableError' ||
    /reach|ECONNREFUSED|fetch failed|network|timed out/i.test(error.message);

  return (
    <div className="mx-auto max-w-[600px] py-12">
      <Card padding={6}>
        <VStack gap={4}>
          <div>
            <Heading level={1} weight="semibold">
              {isServerUnreachable
                ? "ChequeMate can't reach its server."
                : 'Something went wrong loading this page.'}
            </Heading>
            <Text as="p" color="secondary" className="mt-2">
              {isServerUnreachable
                ? "ChequeMate can't reach its server. Try again."
                : 'Try reloading this view, or head back to Overview.'}
            </Text>
          </div>
          <HStack gap={2} wrap="wrap">
            <Button type="button" variant="primary" label="Try again" onClick={() => reset()} />
            <Suspense
              fallback={
                <Link
                  href="/"
                  className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-[var(--radius-element,10px)] border border-[var(--color-border-emphasized)] bg-[var(--color-card)] text-[14px] font-medium text-[var(--color-ink)] no-underline"
                >
                  Back to Overview
                </Link>
              }
            >
              <BackToOverviewButton />
            </Suspense>
          </HStack>
        </VStack>
      </Card>
    </div>
  );
}
