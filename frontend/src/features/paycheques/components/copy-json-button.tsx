'use client';

import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { useDialogs } from '@/components/ui/dialog-provider';

export function CopyJsonButton({
  value,
  label = 'Copy JSON',
}: {
  value: unknown;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const { toast } = useDialogs();

  async function handleCopy() {
    try {
      const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast('Could not copy to clipboard');
    }
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="secondary"
      label={copied ? 'Copied' : label}
      onClick={() => void handleCopy()}
    />
  );
}
