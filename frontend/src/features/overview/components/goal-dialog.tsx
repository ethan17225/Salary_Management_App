'use client';

import { useMemo, useState, type KeyboardEvent } from 'react';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { useDialogs } from '@/components/ui/dialog-provider';
import { SessionErrorBanner } from '@/components/ui/session-error-banner';
import { plural } from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import { updateGoalAction } from '../actions/update-goal';

interface GoalDialogTriggerProps {
  goalsByYear: Record<number, number>;
  availableYears: number[];
  activeYear: 'all' | number;
  curYear: number;
}

function formatGoalInput(cents: number | undefined): string {
  if (!cents || cents <= 0) return '';
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}

function parseDraftCents(raw: string | undefined): number {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return 0;
  const n = Number(trimmed.replace(/[$€£,\s]/g, ''));
  return Number.isFinite(n) && n > 0 && n < 10_000_000 ? Math.round(n * 100) : 0;
}

export function GoalDialogTrigger({
  goalsByYear,
  availableYears,
  activeYear,
  curYear,
}: GoalDialogTriggerProps) {
  const { fmt, symbol } = useMoney();
  const [isOpen, setIsOpen] = useState(false);
  const [years, setYears] = useState<number[]>([]);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [newYearVal, setNewYearVal] = useState('');
  const [goalErr, setGoalErr] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);
  const [pending, setPending] = useState<'save' | 'remove' | null>(null);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);
  const { toast } = useDialogs();

  const savedGoalEntries = useMemo(
    () => Object.entries(goalsByYear).filter(([, cents]) => cents > 0),
    [goalsByYear]
  );
  const hasAnySavedGoal = savedGoalEntries.length > 0;
  const triggerLabel =
    activeYear === 'all'
      ? hasAnySavedGoal
        ? 'Edit goals'
        : 'Set goals'
      : goalsByYear[activeYear]
        ? 'Change goal'
        : 'Set a goal';

  const openModal = () => {
    const yearSet = new Set<number>([
      ...availableYears,
      ...Object.keys(goalsByYear).map(Number),
      curYear,
      ...(typeof activeYear === 'number' ? [activeYear] : []),
    ]);
    const sortedYears = [...yearSet].sort((a, b) => b - a);
    const nextDrafts: Record<number, string> = {};
    for (const y of sortedYears) {
      nextDrafts[y] = formatGoalInput(goalsByYear[y]);
    }
    setYears(sortedYears);
    setDrafts(nextDrafts);
    setNewYearVal('');
    setGoalErr('');
    setSessionExpired(false);
    setPending(null);
    setConfirmRemoveOpen(false);
    setIsCoarsePointer(window.matchMedia('(pointer: coarse)').matches);
    setIsOpen(true);
  };

  const handleAddYear = () => {
    const trimmed = newYearVal.trim();
    if (!/^\d{4}$/.test(trimmed)) {
      setGoalErr('Enter a 4-digit year between 1900 and 2100.');
      return;
    }
    const yr = Number(trimmed);
    if (yr < 1900 || yr > 2100) {
      setGoalErr('Year must be between 1900 and 2100.');
      return;
    }
    setGoalErr('');
    if (!years.includes(yr)) {
      setYears((prev) => [...prev, yr].sort((a, b) => b - a));
      setDrafts((prev) => ({ ...prev, [yr]: formatGoalInput(goalsByYear[yr]) }));
    }
    setNewYearVal('');
  };

  const handleAddYearKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      e.preventDefault();
      e.stopPropagation();
      handleAddYear();
    }
  };

  const saveGoals = async (kind: 'save' | 'remove') => {
    if (pending) return;
    setGoalErr('');
    setSessionExpired(false);
    setPending(kind);
    try {
      const targetYears = new Set<number>([...years, ...Object.keys(goalsByYear).map(Number)]);
      const payload: Record<string, string> = {};
      for (const y of targetYears) {
        payload[String(y)] = kind === 'remove' ? '' : (drafts[y] ?? '').trim();
      }
      const res = await updateGoalAction({ goals: payload });
      if (!res.success) {
        setGoalErr(res.error);
        setSessionExpired(Boolean(res.sessionExpired));
        setConfirmRemoveOpen(false);
        return;
      }
      setConfirmRemoveOpen(false);
      setIsOpen(false);
      const hasRemaining = Object.values(payload).some((v) => v !== '');
      toast(hasRemaining ? 'Goals saved' : 'Goals removed');
    } catch (err) {
      setGoalErr(err instanceof Error ? err.message : 'Failed to save goals');
    } finally {
      setPending(null);
    }
  };

  const focusYear = activeYear === 'all' ? curYear : activeYear;
  const { liveTotalCents, liveYearCount } = useMemo(() => {
    let total = 0;
    let count = 0;
    for (const y of years) {
      const cents = parseDraftCents(drafts[y]);
      if (cents > 0) {
        total += cents;
        count += 1;
      }
    }
    return { liveTotalCents: total, liveYearCount: count };
  }, [years, drafts]);

  return (
    <>
      <Button variant="secondary" size="sm" label={triggerLabel} onClick={openModal} />
      <Dialog
        isOpen={isOpen}
        onOpenChange={(open) => {
          if (!open && pending === null) setIsOpen(false);
        }}
        width={460}
        maxHeight="88dvh"
        purpose="form"
        padding={5}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveGoals('save');
          }}
          className="flex flex-col flex-1 min-h-0 gap-4"
        >
          <DialogHeader
            title="Yearly income goals"
            onOpenChange={(open) => {
              if (!open && pending === null) setIsOpen(false);
            }}
          />

          <div className="flex-1 min-h-0 overflow-y-auto -mx-1 px-1 py-0.5">
            <VStack gap={3}>
              <Text as="p" type="supporting" color="secondary">
                Set a separate take-home goal for each year. Leave a year blank to remove its goal.
              </Text>

              {years.map((y) => {
                const val = drafts[y] ?? '';
                const label =
                  y === activeYear ? `${y} goal (${symbol}) · viewing` : `${y} goal (${symbol})`;
                return (
                  <div key={y} className="flex items-end gap-2">
                    <div className="flex-1 min-w-0">
                      <TextInput
                        label={label}
                        htmlName={`goal-${y}`}
                        size="md"
                        inputMode="decimal"
                        enterKeyHint="next"
                        autoComplete="off"
                        placeholder="30000"
                        value={val}
                        onChange={(next) => setDrafts((prev) => ({ ...prev, [y]: next }))}
                        hasAutoFocus={!isCoarsePointer && y === focusYear}
                      />
                    </div>
                    {val ? (
                      <Button
                        type="button"
                        variant="secondary"
                        size="md"
                        label="Clear"
                        isDisabled={pending !== null}
                        onClick={() => setDrafts((prev) => ({ ...prev, [y]: '' }))}
                      />
                    ) : null}
                  </div>
                );
              })}

              <div className="pt-2 border-t border-[var(--color-border)] flex items-end gap-2">
                <div className="flex-1 min-w-0">
                  <TextInput
                    label="Add another year"
                    htmlName="add-year"
                    size="md"
                    inputMode="numeric"
                    enterKeyHint="done"
                    autoComplete="off"
                    placeholder={String((years[0] ?? curYear) + 1)}
                    value={newYearVal}
                    onChange={setNewYearVal}
                    onKeyDown={handleAddYearKeyDown}
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  label="Add year"
                  isDisabled={pending !== null}
                  onClick={handleAddYear}
                />
              </div>

              {liveYearCount > 0 ? (
                <div className="rounded-[10px] bg-[var(--color-background-muted)] px-3 py-2 flex items-center justify-between gap-2 text-[13px]">
                  <span className="text-[var(--color-text-secondary)]">
                    Combined across {plural(liveYearCount, 'year')}
                  </span>
                  <span className="num font-semibold text-[var(--color-text-primary)]">
                    {fmt(liveTotalCents)}
                  </span>
                </div>
              ) : null}

              <SessionErrorBanner error={goalErr} sessionExpired={sessionExpired} />
            </VStack>
          </div>

          <Divider />

          <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
            {hasAnySavedGoal ? (
              <Button
                type="button"
                variant="destructive"
                label={
                  pending === 'remove'
                    ? 'Removing…'
                    : savedGoalEntries.length > 1
                      ? 'Remove all'
                      : 'Remove goal'
                }
                isLoading={pending === 'remove'}
                isDisabled={pending !== null && pending !== 'remove'}
                onClick={() => setConfirmRemoveOpen(true)}
              />
            ) : (
              <span />
            )}
            <HStack gap={2} wrap="wrap">
              <Button
                type="button"
                variant="secondary"
                label="Cancel"
                isDisabled={pending !== null}
                onClick={() => setIsOpen(false)}
              />
              <Button
                type="submit"
                variant="primary"
                label={
                  pending === 'save'
                    ? 'Saving…'
                    : years.length === 1
                      ? 'Save goal'
                      : 'Save goals'
                }
                isLoading={pending === 'save'}
                isDisabled={pending !== null && pending !== 'save'}
              />
            </HStack>
          </HStack>
        </form>
      </Dialog>

      <AlertDialog
        isOpen={confirmRemoveOpen}
        onOpenChange={(open) => {
          if (!open && pending === null) setConfirmRemoveOpen(false);
        }}
        title={savedGoalEntries.length > 1 ? 'Remove all income goals?' : 'Remove income goal?'}
        description={
          savedGoalEntries.length > 1
            ? 'This clears every saved yearly income goal. You can set new goals anytime.'
            : 'This clears your saved income goal. You can set a new goal anytime.'
        }
        cancelLabel="Cancel"
        actionLabel={savedGoalEntries.length > 1 ? 'Remove all' : 'Remove goal'}
        actionVariant="destructive"
        isActionLoading={pending === 'remove'}
        onAction={() => void saveGoals('remove')}
      />
    </>
  );
}
