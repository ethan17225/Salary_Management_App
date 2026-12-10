'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { useDialogs } from '@/components/ui/dialog-provider';
import {
  bulkCompleteSplitsAction,
  toggleSplitCompletedAction,
} from '@/features/paycheques/actions/split-actions';
import {
  copyTextToClipboard,
  dateLabel,
  localDateLabel,
  plural,
  subtractDaysIso,
} from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import type { Paycheque, PaychequeSplit, Source } from '@/types/payday';

interface MoneyToMoveCardProps {
  paycheques: Paycheque[];
  sourcesById: Map<number, Source>;
  today: string;
}

interface PaychequeSplitGroup {
  paycheque: Paycheque;
  source: { name: string; color: string };
  incomplete: PaychequeSplit[];
  completed: PaychequeSplit[];
}

export function MoneyToMoveCard({
  paycheques,
  sourcesById,
  today,
}: MoneyToMoveCardProps) {
  const { fmt } = useMoney();
  const router = useRouter();
  const { toast, errorToast } = useDialogs();
  const [showOlder, setShowOlder] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const cutoffIso = useMemo(() => subtractDaysIso(today, 60), [today]);

  const {
    hasAnyBucketSplits,
    recentIncomplete,
    olderIncomplete,
    completedEntries,
    pendingTotalCents,
    pendingSplitCount,
  } = useMemo(() => {
    const groups: PaychequeSplitGroup[] = [];
    const done: Array<{
      paycheque: Paycheque;
      sourceName: string;
      split: PaychequeSplit;
    }> = [];
    let anyBucket = false;

    const sorted = [...paycheques].sort((a, b) =>
      b.paid_on.localeCompare(a.paid_on) || b.id - a.id
    );

    for (const p of sorted) {
      const bucketSplits = (p.splits ?? []).filter(
        (s) => s.kind === 'bucket' && s.amount_cents > 0
      );
      if (bucketSplits.length === 0) continue;
      anyBucket = true;
      const src = sourcesById.get(p.source_id) ?? {
        name: 'Unknown',
        color: '#94a3b8',
      };
      const incomplete = bucketSplits.filter((s) => !s.completed_at);
      const completed = bucketSplits.filter((s) => Boolean(s.completed_at));
      for (const s of completed) {
        done.push({ paycheque: p, sourceName: src.name, split: s });
      }
      if (incomplete.length > 0) {
        groups.push({ paycheque: p, source: src, incomplete, completed });
      }
    }

    const recent = groups.filter((g) => g.paycheque.paid_on >= cutoffIso);
    const older = groups.filter((g) => g.paycheque.paid_on < cutoffIso);
    let totalCents = 0;
    let totalSplits = 0;
    for (const g of recent) {
      for (const s of g.incomplete) {
        totalCents += s.amount_cents;
        totalSplits += 1;
      }
    }

    done.sort((a, b) =>
      (b.split.completed_at ?? '').localeCompare(a.split.completed_at ?? '')
    );

    return {
      hasAnyBucketSplits: anyBucket,
      recentIncomplete: recent,
      olderIncomplete: older,
      completedEntries: done,
      pendingTotalCents: totalCents,
      pendingSplitCount: totalSplits,
    };
  }, [paycheques, sourcesById, cutoffIso]);

  if (!hasAnyBucketSplits) return null;

  const visibleGroups = showOlder
    ? [...recentIncomplete, ...olderIncomplete]
    : recentIncomplete;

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

  async function handleToggleSingle(
    paychequeId: number,
    split: PaychequeSplit,
    completed: boolean
  ) {
    if (busyKey !== null) return;
    setBusyKey(`s:${split.id}`);
    try {
      const res = await toggleSplitCompletedAction(paychequeId, split.id, completed);
      if (!res.success) {
        errorToast(res.error, res.sessionExpired);
        return;
      }
      router.refresh();
      if (completed) {
        toast(`Marked ${split.label} moved`, async () => {
          const undo = await toggleSplitCompletedAction(paychequeId, split.id, false);
          if (!undo.success) throw new Error(undo.error);
          router.refresh();
        });
      } else {
        toast(`Restored ${split.label} to pending`);
      }
    } catch (err) {
      errorToast(err instanceof Error ? err.message : 'Failed to update transfer');
    } finally {
      setBusyKey(null);
    }
  }

  async function handleMarkGroupMoved(group: PaychequeSplitGroup) {
    if (busyKey !== null) return;
    const ids = group.incomplete.map((s) => s.id);
    if (ids.length === 0) return;
    setBusyKey(`g:${group.paycheque.id}`);
    try {
      const res = await bulkCompleteSplitsAction(ids, true);
      if (!res.success) {
        errorToast(res.error, res.sessionExpired);
        return;
      }
      router.refresh();
      toast(
        `Marked ${plural(ids.length, 'transfer')} moved for ${group.source.name}`,
        async () => {
          const undo = await bulkCompleteSplitsAction(ids, false);
          if (!undo.success) throw new Error(undo.error);
          router.refresh();
        }
      );
    } catch (err) {
      errorToast(err instanceof Error ? err.message : 'Failed to update transfers');
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className="mt-4">
      <Card padding={5}>
        <div className="flex items-center justify-between gap-3 flex-wrap mb-3.5">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Heading level={3} accessibilityLevel={2} weight="semibold">
                Money to move
              </Heading>
              {pendingSplitCount > 0 ? (
                <Badge
                  variant="warning"
                  label={`${plural(pendingSplitCount, 'transfer')} · ${fmt(pendingTotalCents)}`}
                />
              ) : (
                <Badge variant="success" label="All caught up" />
              )}
            </div>
            <Text as="p" type="supporting" color="secondary">
              Transfers to move from your last 60 days of paycheques
            </Text>
          </div>
          <HStack gap={2} wrap="wrap">
            {olderIncomplete.length > 0 ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                label={
                  showOlder
                    ? 'Hide older'
                    : `Show older (${olderIncomplete.length})`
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

        {visibleGroups.length === 0 ? (
          <div className="flex items-center gap-2.5 py-4 px-3 rounded-[var(--radius-element,10px)] bg-[var(--color-background-muted)] border border-[var(--color-border)] text-[14px] text-[var(--color-text-secondary)]">
            <CheckCircleIcon
              className="size-5 text-[var(--color-status-success-text,#15803d)] shrink-0"
              aria-hidden="true"
            />
            <span>
              All caught up — no pending bucket transfers in the last 60 days.
            </span>
          </div>
        ) : (
          <div className="grid gap-3">
            {visibleGroups.map((group) => {
              const groupBusy = busyKey === `g:${group.paycheque.id}`;
              return (
                <div
                  key={group.paycheque.id}
                  className="rounded-[var(--radius-container,12px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] p-3.5 transition-opacity motion-reduce:transition-none"
                >
                  <div className="flex items-center justify-between gap-3 flex-wrap pb-2.5 mb-2.5 border-b border-[var(--color-border)]">
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                      <span
                        className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
                        style={{ '--c': group.source.color } as CSSProperties}
                      />
                      <strong className="text-[14px] font-semibold truncate">
                        {group.source.name}
                      </strong>
                      <Text as="span" type="supporting" color="secondary" hasTabularNumbers>
                        {dateLabel(group.paycheque.paid_on, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}{' '}
                        · {fmt(group.paycheque.amount_cents)} net
                      </Text>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      label={groupBusy ? 'Marking…' : 'Mark all moved'}
                      isLoading={groupBusy}
                      isDisabled={busyKey !== null}
                      onClick={() => void handleMarkGroupMoved(group)}
                    />
                  </div>
                  <div className="grid gap-2">
                    {group.incomplete.map((s) => {
                      const rowBusy = busyKey === `s:${s.id}`;
                      return (
                        <div
                          key={s.id}
                          className="flex items-center justify-between gap-3 flex-wrap text-[14px]"
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <span
                              className="size-2 rounded-full bg-(--c) shrink-0 inline-block"
                              style={{ '--c': s.color } as CSSProperties}
                            />
                            <span className="truncate">{s.label}</span>
                          </span>
                          <HStack gap={1.5} vAlign="center" wrap="wrap">
                            <span className="num font-semibold mr-1">
                              {fmt(s.amount_cents)}
                            </span>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              label={copiedId === s.id ? 'Copied' : 'Copy'}
                              aria-label={`Copy ${s.label} amount ${fmt(s.amount_cents)}`}
                              onClick={() => void copyAmount(s)}
                            />
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              label={rowBusy ? 'Saving…' : 'Mark moved'}
                              isLoading={rowBusy}
                              isDisabled={busyKey !== null}
                              onClick={() =>
                                void handleToggleSingle(group.paycheque.id, s, true)
                              }
                            />
                          </HStack>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {showCompleted && completedEntries.length > 0 ? (
          <div className="mt-4 pt-3.5 border-t border-[var(--color-border)] grid gap-2">
            <Text as="p" type="supporting" weight="medium" color="secondary">
              Moved transfers
              {completedEntries.length > 30
                ? ` (showing 30 of ${completedEntries.length})`
                : ''}
            </Text>
            {completedEntries.slice(0, 30).map(({ paycheque, sourceName, split }) => (
              <div
                key={split.id}
                className="flex items-center justify-between gap-3 flex-wrap text-[13px] py-1.5 px-2.5 rounded-[var(--radius-element,8px)] bg-[var(--color-background-muted)]/60"
              >
                <span className="inline-flex items-center gap-2 min-w-0 text-[var(--color-text-secondary)]">
                  <span
                    className="size-2 rounded-full bg-(--c) shrink-0 inline-block"
                    style={{ '--c': split.color } as CSSProperties}
                  />
                  <span className="truncate">
                    {split.label} ({sourceName} ·{' '}
                    {dateLabel(paycheque.paid_on, { month: 'short', day: 'numeric' })})
                  </span>
                  {split.completed_at ? (
                    <span>
                      · Moved on{' '}
                      {localDateLabel(split.completed_at, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  ) : null}
                </span>
                <HStack gap={1.5} vAlign="center">
                  <span className="num font-medium">{fmt(split.amount_cents)}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    label="Undo"
                    isDisabled={busyKey !== null}
                    onClick={() => void handleToggleSingle(paycheque.id, split, false)}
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
