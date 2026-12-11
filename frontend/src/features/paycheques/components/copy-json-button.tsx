'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { useDialogs } from '@/components/ui/dialog-provider';
import { copyTextToClipboard } from '@/lib/utils';

export function CopyJsonButton({
  value,
  label = 'Copy JSON',
}: {
  value: unknown;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAnnouncementRef = useRef('');
  const { toast } = useDialogs();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    if (timerRef.current) clearTimeout(timerRef.current);
    const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
    const ok = await copyTextToClipboard(text);
    const nextMsg = ok ? 'Copied' : 'Copy failed';
    const uniqueMsg = nextMsg === lastAnnouncementRef.current ? `${nextMsg}\u00A0` : nextMsg;
    lastAnnouncementRef.current = uniqueMsg;
    setAnnouncement(uniqueMsg);

    if (ok) {
      setCopied(true);
      timerRef.current = setTimeout(() => {
        setCopied(false);
        setAnnouncement('');
      }, 1600);
    } else {
      toast('Could not copy to clipboard');
      timerRef.current = setTimeout(() => setAnnouncement(''), 1600);
    }
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        label={copied ? 'Copied' : label}
        onClick={() => void handleCopy()}
      />
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>
    </>
  );
}
