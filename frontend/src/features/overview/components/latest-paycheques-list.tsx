'use client';

import type { CSSProperties } from 'react';
import { Text } from '@astryxdesign/core/Text';
import { useDialogs } from '@/components/ui/dialog-provider';
import { dateLabel, fmt } from '@/lib/utils';
import type { Paycheque, Source } from '@/types/payday';

export function LatestPaychequesList({
  paycheques,
  sources,
}: {
  paycheques: Paycheque[];
  sources: Source[];
}) {
  const { openPaychequeDialog } = useDialogs();
  const srcById = (id: number) =>
    sources.find((s) => s.id === id) || { name: 'Unknown', color: '#94a3b8' };

  if (!paycheques.length) {
    return (
      <Text as="p" type="supporting" color="secondary">
        No paycheques yet.{' '}
        <span className="hidden [@media(pointer:fine)]:inline">Press N to add one.</span>
      </Text>
    );
  }

  return (
    <ul className="list-none m-0 p-0 divide-y divide-[var(--color-border)]">
      {paycheques.slice(0, 5).map((p) => {
        const s = srcById(p.source_id);
        return (
          <li key={p.id} className="py-2 first:pt-0 last:pb-0">
            <button
              className="flex items-center gap-3 w-[calc(100%+16px)] -mx-2 py-2 px-2 rounded-[var(--radius-element,10px)] cursor-pointer text-left transition-colors duration-150 hover:bg-[var(--color-background-muted)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
              type="button"
              onClick={() => openPaychequeDialog(p)}
              aria-label={`Edit ${s.name} paycheque of ${fmt(p.amount_cents)}`}
            >
              <span
                className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
                style={{ '--c': s.color } as CSSProperties}
              />
              <span className="flex-1 min-w-0 grid">
                <span className="font-medium text-[14px] text-[var(--color-text-primary)] truncate">
                  {s.name}
                </span>
                <span className="text-[13px] text-[var(--color-text-secondary)] truncate">
                  {dateLabel(p.paid_on)}
                  {p.note ? ` · ${p.note}` : ''}
                </span>
              </span>
              <span className="num text-[14px] font-medium text-[var(--color-text-primary)]">
                {fmt(p.amount_cents)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
