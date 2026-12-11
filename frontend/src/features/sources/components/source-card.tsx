'use client';

import { Suspense, type CSSProperties, type ReactNode } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { useDialogs } from '@/components/ui/dialog-provider';
import { withYearQuery } from '@/lib/utils';
import type { Source } from '@/types/payday';

function SourceDetailsLink({ source }: { source: Source }) {
  const searchParams = useSearchParams();
  const href = withYearQuery(`/sources/${source.id}`, searchParams.get('year'));
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 min-h-[36px] [@media(pointer:coarse)]:min-h-[44px] text-[14px] font-medium text-[var(--color-text-primary)] no-underline after:absolute after:inset-0 after:rounded-[var(--radius-container,12px)] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-[var(--color-accent)] focus-visible:after:outline-offset-2"
      aria-label={`${source.name} — view source details`}
    >
      <span className="size-2 rounded-full bg-(--c) shrink-0" aria-hidden="true" />
      View details
      <ArrowRightIcon
        className="size-3.5 transition-transform duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-[3px]"
        aria-hidden="true"
      />
    </Link>
  );
}

export function SourceCardShell({
  source,
  children,
}: {
  source: Source;
  children: ReactNode;
}) {
  const { openSourceDialog } = useDialogs();
  const fallbackHref = `/sources/${source.id}`;

  return (
    <div
      className="group relative md:col-span-6 lg:col-span-4 transition-transform duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5"
      style={{ '--c': source.color } as CSSProperties}
    >
      <Card padding={5} height="100%">
        <div className="flex flex-col gap-4 h-full">
          {children}
          <div className="flex items-center justify-between gap-3 mt-auto pt-3 border-t border-[var(--color-border)]">
            <Suspense
              fallback={
                <Link
                  href={fallbackHref}
                  className="inline-flex items-center gap-1.5 min-h-[36px] [@media(pointer:coarse)]:min-h-[44px] text-[14px] font-medium text-[var(--color-text-primary)] no-underline after:absolute after:inset-0 after:rounded-[var(--radius-container,12px)]"
                  aria-label={`${source.name} — view source details`}
                >
                  <span className="size-2 rounded-full bg-(--c) shrink-0" aria-hidden="true" />
                  View details
                </Link>
              }
            >
              <SourceDetailsLink source={source} />
            </Suspense>
            <div className="relative z-10">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                label="Edit"
                aria-label={`Edit ${source.name}`}
                onClick={() => openSourceDialog(source)}
              />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
