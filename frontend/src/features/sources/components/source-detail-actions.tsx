'use client';

import { PencilSquareIcon, PlusIcon } from '@heroicons/react/24/outline';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { useDialogs } from '@/components/ui/dialog-provider';
import { dateLabel } from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import type { Paycheque, Source } from '@/types/payday';

export function AddSourceButton() {
  const { openSourceDialog } = useDialogs();
  return (
    <Button
      type="button"
      variant="primary"
      icon={<PlusIcon className="size-4" aria-hidden="true" />}
      label="Add source"
      onClick={() => openSourceDialog()}
    />
  );
}

export function SourceDetailHeaderActions({ source }: { source: Source }) {
  const { openSourceDialog, openPaychequeDialog } = useDialogs();
  return (
    <HStack gap={2} wrap="wrap">
      <Button
        type="button"
        variant="secondary"
        icon={<PencilSquareIcon className="size-4" aria-hidden="true" />}
        label="Edit source"
        onClick={() => openSourceDialog(source)}
      />
      <Button
        type="button"
        variant="primary"
        icon={<PlusIcon className="size-4" aria-hidden="true" />}
        label={`Add to ${source.name}`}
        onClick={() => openPaychequeDialog(null, source.id)}
      />
    </HStack>
  );
}

export function SourceRecordItemButton({
  title,
  paycheque,
}: {
  title: string;
  paycheque: Paycheque;
}) {
  const { fmt } = useMoney();
  const { openPaychequeDialog } = useDialogs();
  return (
    <button
      type="button"
      className="flex items-center gap-3 w-[calc(100%+16px)] -mx-2 py-2 px-2 rounded-[var(--radius-element,10px)] cursor-pointer text-left transition-colors duration-150 hover:bg-[var(--color-background-muted)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
      onClick={() => openPaychequeDialog(paycheque)}
    >
      <span className="flex-1 min-w-0 grid">
        <span className="font-medium text-[14px] text-[var(--color-text-primary)]">{title}</span>
        <span className="text-[13px] text-[var(--color-text-secondary)] truncate">
          {dateLabel(paycheque.paid_on)}
          {paycheque.note ? ` · ${paycheque.note}` : ''}
        </span>
      </span>
      <span className="num text-[14px] font-semibold">{fmt(paycheque.amount_cents)}</span>
    </button>
  );
}
