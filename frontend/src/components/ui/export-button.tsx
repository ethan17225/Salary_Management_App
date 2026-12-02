'use client';

import type { ComponentProps } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';

function DownloadAnchor(props: ComponentProps<'a'>) {
  return <a {...props} download />;
}

export function ExportButton({
  href,
  label = 'Export',
}: {
  href: string;
  label?: string;
}) {
  return (
    <Button
      href={href}
      as={DownloadAnchor}
      variant="secondary"
      size="md"
      icon={<ArrowDownTrayIcon className="size-4" aria-hidden="true" />}
      label={label}
    />
  );
}
