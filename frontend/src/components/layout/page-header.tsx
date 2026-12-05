'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { HStack } from '@astryxdesign/core/HStack';

interface PageHeaderProps {
  title: string;
  subtitle?: ReactNode;
  leading?: ReactNode;
  backLink?: {
    href: string;
    label: string;
  };
  actions?: ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  leading,
  backLink,
  actions,
}: PageHeaderProps) {
  return (
    <header className="mb-6">
      {backLink ? (
        <div className="mb-3">
          <Link
            href={backLink.href}
            className="inline-flex items-center gap-1.5 min-h-[36px] [@media(pointer:coarse)]:min-h-[44px] -ml-2 px-2 rounded-[var(--radius-element,10px)] text-[14px] font-medium text-[var(--color-text-secondary)] no-underline transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--color-text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--color-background-surface)]"
          >
            <ArrowLeftIcon className="size-4 shrink-0" aria-hidden="true" />
            {backLink.label}
          </Link>
        </div>
      ) : null}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          {leading ? <div className="mb-1.5 flex items-center gap-2 flex-wrap">{leading}</div> : null}
          <Heading level={1} weight="semibold">
            {title}
          </Heading>
          {subtitle ? (
            <Text as="p" type="supporting" color="secondary">
              {subtitle}
            </Text>
          ) : null}
        </div>
        {actions ? (
          <HStack gap={2} vAlign="center" wrap="wrap">
            {actions}
          </HStack>
        ) : null}
      </div>
    </header>
  );
}
