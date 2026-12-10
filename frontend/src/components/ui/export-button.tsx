'use client';

import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { useDialogs } from '@/components/ui/dialog-provider';
import { SESSION_EXPIRED_MESSAGE } from '@/lib/auth-redirect';

function parseFilename(header: string | null): string {
  if (!header) return 'chequemate-export.csv';
  const utfMatch = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utfMatch?.[1]) {
    try {
      return decodeURIComponent(utfMatch[1].trim());
    } catch {
      return utfMatch[1].trim();
    }
  }
  const plainMatch = header.match(/filename="?([^";]+)"?/i);
  return plainMatch?.[1]?.trim() || 'chequemate-export.csv';
}

export function ExportButton({
  href,
  label = 'Export',
}: {
  href: string;
  label?: string;
}) {
  const { errorToast } = useDialogs();
  const [downloading, setDownloading] = useState(false);

  async function handleExport() {
    if (downloading) return;
    setDownloading(true);
    try {
      const res = await fetch(href, { cache: 'no-store' });
      if (!res.ok) {
        if (res.status === 401) {
          errorToast(SESSION_EXPIRED_MESSAGE, true);
          return;
        }
        const payload = (await res.json().catch(() => ({}))) as { error?: string };
        errorToast(payload.error || `Export failed (${res.status}).`);
        return;
      }

      const blob = await res.blob();
      const filename = parseFilename(res.headers.get('content-disposition'));
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      errorToast(err instanceof Error ? err.message : 'Export failed. Try again.');
    } finally {
      setDownloading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="md"
      icon={<ArrowDownTrayIcon className="size-4" aria-hidden="true" />}
      label={downloading ? 'Exporting…' : label}
      isLoading={downloading}
      isDisabled={downloading}
      onClick={() => void handleExport()}
    />
  );
}
