'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { useDialogs } from '@/components/ui/dialog-provider';
import { toggleSplitCompletedAction } from '@/features/paycheques/actions/split-actions';
import {
  copyTextToClipboard,
  dateLabel,
  localDateLabel,
  plural,
  subtractDaysIso,
} from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import type { Paycheque, PaychequeSplit, Source } from '@/types/payday';

interface TaxReserveChecklistCardProps {
  paycheques: Paycheque[];
  inYearPaycheques: Paycheque[];
  sourcesById: Map<number, Source>;
  today: string;
}

interface ReserveEntry {
  paycheque: Paycheque;
  source: { name: string };
  split: PaychequeSplit;
}

export function TaxReserveChecklistCard({
  paycheques,
  inYearPaycheques,
  sourcesById,
  today,
}: TaxReserveChecklistCardProps) {
  const { fmt } = useMoney();
  const router = useRouter();
  const { toast, errorToast } = useDialogs();
  const [showOlder, setShowOlder] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const cutoffIso = useMemo(() => subtractDaysIso(today, 60), [today]);

  const {
    hasAnyReserveSplits,
    recentPending,
    olderPending,
    completedEntries,
    plannedYtdCents,
    setAsideYtdCents,
  } = useMemo(() => {
    const sorted = [...paycheques].sort((a, b) =>
      b.paid_on.localeCompare(a.paid_on) || b.id - a.id
    );
    const pending: ReserveEntry[] = [];
    const done: ReserveEntry[] = [];
    let any = false;

    for (const p of sorted) {
      const reserves = (p.splits ?? []).filter(
        (s) => s.kind === 'tax_reserve' && s.amount_cents > 0
      );
      if (reserves.length === 0) continue;
      any = true;
      const src = sourcesById.get(p.source_id) ?? { name: 'Unknown' };
      for (const split of reserves) {
        if (split.completed_at) done.push({ paycheque: p, source: src, split });
        else pending.push({ paycheque: p, source: src, split });
      }
    }

    let planned = 0;
    let aside = 0;
    for (const p of inYearPaycheques) {
      for (const s of p.splits ?? []) {
        if (s.kind !== 'tax_reserve') continue;
        planned += s.amount_cents;
        if (s.completed_at) aside += s.amount_cents;
      }
    }

    done.sort((a, b) =>
      (b.split.completed_at ?? '').localeCompare(a.split.completed_at ?? '')
    );

    return {
      hasAnyReserveSplits: any,
      recentPending: pending.filter((e) => e.paycheque.paid_on >= cutoffIso),
      olderPending: pending.filter((e) => e.paycheque.paid_on < cutoffIso),
      completedEntries: done,
      plannedYtdCents: planned,
      setAsideYtdCents: aside,
    };
  }, [paycheques, inYearPaycheques, sourcesById, cutoffIso]);

  if (!hasAnyReserveSplits) return null;

  const visiblePending = showOlder
    ? [...recentPending, ...olderPending]
    : recentPending;

  async function copyAmount(split: PaychequeSplit) {
    const ok = await copyTextToClipboard((split.amount_cents / 100).toFixed(2));
    if (ok) {
      setCopiedId(split.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === split.id ? null : prev));
      }, 1500);
    } else {
      errorToast('Could not copy to clipboard');
    }
  }

  async function handleToggle(
    paychequeId: number,
    split: PaychequeSplit,
    completed: boolean
  ) {
    if (busyId !== null) return;
    setBusyId(split.id);
    try {
      const res = await toggleSplitCompletedAction(paychequeId, split.id, completed);
      if (!res.success) {
        errorToast(res.error, res.sessionExpired);
        return;
      }
      router.refresh();
      if (completed) {
        toast('Marked tax reserve set aside', async () => {
          const undo = await toggleSplitCompletedAction(paychequeId, split.id, false);
          if (!undo.success) throw new Error(undo.error);
          router.refresh();
        });
      } else {
        toast('Restored tax reserve to pending');
      }
    } catch (err) {
      errorToast(err instanceof Error ? err.message : 'Failed to update tax reserve');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mt-4">
      <Card padding={5}>
        <div className="flex items-center justify-between gap-3 flex-wrap mb-3.5">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Heading level={3} accessibilityLevel={2} weight="semibold">
                Tax to set aside
              </Heading>
              {recentPending.length > 0 ? (
                <Badge
                  variant="warning"
                  label={`${plural(recentPending.length, 'reserve')} pending`}
                />
              ) : (
                <Badge variant="success" label="All caught up" />
              )}
            </div>
            <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
              Set aside {fmt(setAsideYtdCents)} of {fmt(plannedYtdCents)} snapshotted in view
            </Text>
          </div>
          <HStack gap={2} wrap="wrap">
            {olderPending.length > 0 ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                label={
                  showOlder ? 'Hide older' : `Show older (${olderPending.length})`
                }
                onClick={() => setShowOlder((v) => !v)}
              />
            ) : null}
            {completedEntries.length > 0 ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                label={
                  showCompleted
                    ? 'Hide completed'
                    : `Completed (${completedEntries.length})`
                }
                onClick={() => setShowCompleted((v) => !v)}
              />
            ) : null}
          </HStack>
        </div>

        {visiblePending.length === 0 ? (
          <div className="flex items-center gap-2.5 py-3.5 px-3 rounded-[var(--radius-element,10px)] bg-[var(--color-background-muted)] border border-[var(--color-border)] text-[14px] text-[var(--color-text-secondary)]">
            <CheckCircleIcon
              className="size-5 text-[var(--color-status-success-text,#15803d)] shrink-0"
              aria-hidden="true"
            />
            <span>All caught up — no pending tax reserves in the last 60 days.</span>
          </div>
        ) : (
          <div className="grid gap-2">
            {visiblePending.map(({ paycheque, source, split }) => {
              const rowBusy = busyId === split.id;
              return (
                <div
                  key={split.id}
                  className="flex items-center justify-between gap-3 flex-wrap py-2.5 px-3 rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] text-[14px] transition-opacity motion-reduce:transition-none"
                >
                  <div className="min-w-0">
                    <strong className="font-medium">{source.name}</strong>
                    <Text as="span" type="supporting" color="secondary" hasTabularNumbers className="ml-2">
                      {dateLabel(paycheque.paid_on, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Text>
                  </div>
                  <HStack gap={1.5} vAlign="center" wrap="wrap">
                    <span className="num font-semibold mr-1">
                      {fmt(split.amount_cents)}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      label={copiedId === split.id ? 'Copied' : 'Copy'}
                      aria-label={`Copy tax reserve ${fmt(split.amount_cents)}`}
                      onClick={() => void copyAmount(split)}
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      label={rowBusy ? 'Saving…' : 'Mark set aside'}
                      isLoading={rowBusy}
                      isDisabled={busyId !== null}
                      onClick={() => void handleToggle(paycheque.id, split, true)}
                    />
                  </HStack>
                </div>
              );
            })}
          </div>
        )}

        {showCompleted && completedEntries.length > 0 ? (
          <div className="mt-4 pt-3.5 border-t border-[var(--color-border)] grid gap-2">
            <Text as="p" type="supporting" weight="medium" color="secondary">
              Set aside
              {completedEntries.length > 30
                ? ` (showing 30 of ${completedEntries.length})`
                : ''}
            </Text>
            {completedEntries.slice(0, 30).map(({ paycheque, source, split }) => (
              <div
                key={split.id}
                className="flex items-center justify-between gap-3 flex-wrap text-[13px] py-1.5 px-2.5 rounded-[var(--radius-element,8px)] bg-[var(--color-background-muted)]/60"
              >
                <span className="text-[var(--color-text-secondary)]">
                  {source.name} ·{' '}
                  {dateLabel(paycheque.paid_on, { month: 'short', day: 'numeric' })}
                  {split.completed_at
                    ? ` · Set aside on ${localDateLabel(split.completed_at, {
                        month: 'short',
                        day: 'numeric',
                      })}`
                    : ''}
                </span>
                <HStack gap={1.5} vAlign="center">
                  <span className="num font-medium">{fmt(split.amount_cents)}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    label="Undo"
                    isDisabled={busyId !== null}
                    onClick={() => void handleToggle(paycheque.id, split, false)}
                  />
                </HStack>
              </div>
            ))}
          </div>
        ) : null}
      </Card>
    </div>
  );
}
