'use client';

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { HStack } from '@astryxdesign/core/HStack';
import { Selector } from '@astryxdesign/core/Selector';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { PageHeader } from '@/components/layout/page-header';
import { useDialogs } from '@/components/ui/dialog-provider';
import { formatDuration, formatUtcTimestamp, plural, withYearQuery } from '@/lib/utils';
import { deleteBatchLogAction } from '../actions/benchmark-actions';
import { formatScore, shortHash } from '../lib/format-benchmark';
import type { BenchmarkRunStatus, BenchmarkRunSummary } from '../types/benchmark-types';
import {
  BatchLogFormDialog,
  PruneBatchLogsDialog,
  type SimpleBatchUserOption,
} from './batch-log-dialogs';

const RUN_COMMAND = 'docker compose exec backend python -m scripts.run_benchmark --user <email>';

function runStatusBadge(status: BenchmarkRunStatus) {
  if (status === 'ok') return { variant: 'success' as const, label: 'Finished' };
  if (status === 'error') return { variant: 'error' as const, label: 'Failed' };
  return { variant: 'neutral' as const, label: 'Running' };
}

export function BenchmarkRunsView({
  runs,
  users = [],
  yearParam,
}: {
  runs: BenchmarkRunSummary[];
  users?: SimpleBatchUserOption[];
  yearParam?: string;
}) {
  const router = useRouter();
  const { toast } = useDialogs();
  const [isRefreshing, startTransition] = useTransition();

  const [fUserId, setFUserId] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [fSearch, setFSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingRun, setEditingRun] = useState<BenchmarkRunSummary | null>(null);
  const [pruneOpen, setPruneOpen] = useState(false);
  const [deletingRun, setDeletingRun] = useState<BenchmarkRunSummary | null>(null);
  const [deletingPending, setDeletingPending] = useState(false);

  const userOptions = useMemo(() => {
    const map = new Map<number, string>();
    for (const u of users) map.set(u.id, `${u.name} (${u.email})`);
    for (const r of runs) {
      if (!map.has(r.user_id)) {
        map.set(r.user_id, r.user_email || `User #${r.user_id}`);
      }
    }
    return [
      { value: '', label: 'All users' },
      ...[...map.entries()].map(([id, label]) => ({ value: String(id), label })),
    ];
  }, [users, runs]);

  const metrics = useMemo(() => {
    const finished = runs.filter((r) => r.status === 'ok' && r.field_total > 0);
    const best = finished.reduce<BenchmarkRunSummary | null>(
      (top, r) =>
        !top || r.field_correct / r.field_total > top.field_correct / top.field_total ? r : top,
      null
    );
    return {
      total: runs.length,
      latest: finished[0] ?? null,
      best,
      running: runs.filter((r) => r.status === 'running').length,
    };
  }, [runs]);

  const filteredRuns = useMemo(() => {
    const q = fSearch.trim().toLowerCase();
    return runs.filter((run) => {
      if (fUserId && String(run.user_id) !== fUserId) return false;
      if (fStatus && run.status !== fStatus) return false;
      if (q) {
        const hay = [
          `#${run.id}`,
          run.label ?? '',
          run.user_email ?? '',
          run.user_name ?? '',
          run.vision_model ?? '',
          run.ocr_runtime ?? '',
          run.error_message ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [runs, fUserId, fStatus, fSearch]);

  const isFiltered = Boolean(fUserId || fStatus || fSearch.trim());

  function clearFilters() {
    setFUserId('');
    setFStatus('');
    setFSearch('');
  }

  async function confirmDelete() {
    if (!deletingRun || deletingPending) return;
    setDeletingPending(true);
    const res = await deleteBatchLogAction(deletingRun.id);
    setDeletingPending(false);
    if (!res.success) {
      toast(res.error);
      return;
    }
    setDeletingRun(null);
    toast('Batch log deleted');
    startTransition(() => router.refresh());
  }

  return (
    <section>
      <PageHeader
        title="Batch logs"
        subtitle="System-wide benchmark and batch evaluation runs across all accounts."
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              icon={<TrashIcon className="size-4" aria-hidden="true" />}
              label="Prune batches"
              onClick={() => setPruneOpen(true)}
            />
            <Button
              type="button"
              variant="secondary"
              label={isRefreshing ? 'Refreshing…' : 'Refresh'}
              isLoading={isRefreshing}
              onClick={() => startTransition(() => router.refresh())}
            />
            <Button
              type="button"
              variant="primary"
              icon={<PlusIcon className="size-4" aria-hidden="true" />}
              label="Add batch log"
              onClick={() => {
                setEditingRun(null);
                setFormOpen(true);
              }}
            />
          </>
        }
      />

      <div className="mb-4">
        <Card padding={0}>
          <dl className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-border)]">
            <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
              <dt className="text-[13px] text-[var(--color-text-secondary)]">Batches</dt>
              <dd className="num text-[22px] font-semibold mt-1">{metrics.total}</dd>
            </div>
            <div className="p-4">
              <dt className="text-[13px] text-[var(--color-text-secondary)]">Latest score</dt>
              <dd className="num text-[22px] font-semibold mt-1">
                {metrics.latest ? formatScore(metrics.latest) : '—'}
              </dd>
            </div>
            <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
              <dt className="text-[13px] text-[var(--color-text-secondary)]">Best score</dt>
              <dd className="num text-[22px] font-semibold text-[var(--up)] mt-1">
                {metrics.best ? formatScore(metrics.best) : '—'}
                {metrics.best ? (
                  <span className="text-[13px] text-[var(--color-text-secondary)] font-normal">
                    {' '}
                    · #{metrics.best.id}
                  </span>
                ) : null}
              </dd>
            </div>
            <div className="p-4">
              <dt className="text-[13px] text-[var(--color-text-secondary)]">Running now</dt>
              <dd className="num text-[22px] font-semibold mt-1">{metrics.running}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card padding={4}>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-4">
            <Selector
              label="Account"
              options={userOptions}
              value={fUserId}
              onChange={(v) => setFUserId(v ?? '')}
              width="100%"
            />
          </div>
          <div className="sm:col-span-3">
            <Selector
              label="Status"
              options={[
                { value: '', label: 'All statuses' },
                { value: 'ok', label: 'Finished' },
                { value: 'running', label: 'Running' },
                { value: 'error', label: 'Failed' },
              ]}
              value={fStatus}
              onChange={(v) => setFStatus(v ?? '')}
              width="100%"
            />
          </div>
          <div className={isFiltered ? 'sm:col-span-4' : 'sm:col-span-5'}>
            <TextInput
              type="search"
              label="Search"
              htmlName="q"
              startIcon="search"
              hasClear
              autoComplete="off"
              enterKeyHint="search"
              hasAutoCorrect={false}
              hasSpellCheck={false}
              value={fSearch}
              onChange={setFSearch}
              placeholder="Label, user, model, #ID…"
              width="100%"
            />
          </div>
          {isFiltered ? (
            <div className="sm:col-span-1 flex sm:justify-end">
              <Button variant="ghost" label="Clear" onClick={clearFilters} />
            </div>
          ) : null}
        </div>
      </Card>

      <div className="mt-4">
        <Card padding={0}>
          <div className="px-4 py-3 border-b border-[var(--color-border)] text-[13px] text-[var(--color-text-secondary)]">
            Showing{' '}
            <span className="num text-[var(--color-text-primary)] font-medium">
              {filteredRuns.length}
            </span>{' '}
            of{' '}
            <span className="num text-[var(--color-text-primary)] font-medium">
              {plural(runs.length, 'batch')}
            </span>
          </div>

          {filteredRuns.length === 0 ? (
            <div className="p-8 grid gap-3 justify-items-center text-center">
              <EmptyState
                isCompact
                title={runs.length === 0 ? 'No batch logs yet' : 'No matching batch logs'}
                description={
                  runs.length === 0
                    ? 'Add a manual batch log or run the benchmark CLI command.'
                    : 'Try broadening your account, status, or search filters.'
                }
                actions={
                  isFiltered ? (
                    <Button variant="secondary" label="Clear filters" onClick={clearFilters} />
                  ) : undefined
                }
              />
              {runs.length === 0 ? (
                <code className="num text-[13px] bg-[var(--color-background-muted)] border border-[var(--color-border)] rounded-[var(--radius-element,10px)] px-3 py-2 break-all">
                  {RUN_COMMAND}
                </code>
              ) : null}
            </div>
          ) : (
            <>
              <div
                tabIndex={0}
                role="region"
                aria-label="Benchmark batch runs"
                className="hidden md:block overflow-x-auto payday-scroll"
              >
                <table className="payday-table">
                  <caption className="sr-only">Benchmark batch runs</caption>
                  <thead>
                    <tr>
                      <th scope="col">Batch</th>
                      <th scope="col">Owner</th>
                      <th scope="col">Model</th>
                      <th scope="col" className="text-right">Fields right</th>
                      <th scope="col" className="text-right">Clean files</th>
                      <th scope="col" className="text-right">Duration</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRuns.map((run) => {
                      const href = withYearQuery(`/system/batch-logs/${run.id}`, yearParam);
                      const badge = runStatusBadge(run.status);
                      return (
                        <tr
                          key={run.id}
                          className="hover:bg-[var(--color-background-muted)]/60 transition-colors duration-150"
                        >
                          <td className="align-top max-w-[240px]">
                            <Link
                              href={href}
                              className="num text-sm font-medium text-[var(--color-text-accent)] hover:underline"
                            >
                              #{run.id}
                            </Link>
                            <Link
                              href={href}
                              className="text-sm text-[var(--color-text-primary)] mt-0.5 break-words block hover:text-[var(--color-text-accent)] hover:underline"
                            >
                              {run.label ?? plural(run.sample_count, 'file')}
                            </Link>
                            <div className="num text-[12px] text-[var(--color-text-secondary)] mt-0.5">
                              {formatUtcTimestamp(run.created_at)}
                            </div>
                          </td>
                          <td className="align-top max-w-[180px]">
                            <div className="text-sm font-medium truncate">
                              {run.user_name ?? `User #${run.user_id}`}
                            </div>
                            <div className="text-[12px] text-[var(--color-text-secondary)] truncate">
                              {run.user_email ?? `ID ${run.user_id}`}
                            </div>
                          </td>
                          <td className="align-top">
                            <div className="num text-sm">
                              {run.vision_model ?? `${run.ocr_runtime ?? 'docker'} runtime`}
                            </div>
                            {run.prompt_sha256 ? (
                              <div className="num text-[12px] text-[var(--color-text-secondary)] mt-0.5">
                                prompt {shortHash(run.prompt_sha256)}
                              </div>
                            ) : null}
                          </td>
                          <td className="num align-top text-right">
                            <div className="font-medium">{formatScore(run)}</div>
                            <div className="text-[12px] text-[var(--color-text-secondary)] mt-0.5">
                              {run.field_correct}/{run.field_total}
                            </div>
                          </td>
                          <td className="num align-top text-right">
                            {run.docs_clean}/{run.sample_count}
                          </td>
                          <td className="num align-top text-right">
                            {formatDuration(run.duration_ms)}
                          </td>
                          <td className="align-top">
                            <Badge variant={badge.variant} label={badge.label} />
                          </td>
                          <td className="align-top text-right whitespace-nowrap">
                            <HStack gap={1.5} hAlign="end">
                              <Button
                                variant="secondary"
                                size="sm"
                                label="Inspect"
                                aria-label={`Inspect batch #${run.id}`}
                                href={href}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                label="Edit"
                                aria-label={`Edit batch #${run.id}`}
                                onClick={() => {
                                  setEditingRun(run);
                                  setFormOpen(true);
                                }}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                label="Delete"
                                aria-label={`Delete batch #${run.id}`}
                                onClick={() => setDeletingRun(run)}
                              />
                            </HStack>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <ul className="md:hidden list-none m-0 p-0 divide-y divide-[var(--color-border)]">
                {filteredRuns.map((run) => {
                  const href = withYearQuery(`/system/batch-logs/${run.id}`, yearParam);
                  const badge = runStatusBadge(run.status);
                  return (
                    <li key={run.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={href}
                            className="num text-sm font-medium text-[var(--color-text-accent)] hover:underline"
                          >
                            #{run.id}
                          </Link>
                          <p className="font-medium break-words mt-1">
                            {run.label ?? plural(run.sample_count, 'file')}
                          </p>
                          <Text as="span" type="supporting" color="secondary" size="sm">
                            {run.user_email ?? `User #${run.user_id}`}
                          </Text>
                        </div>
                        <Badge variant={badge.variant} label={badge.label} />
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[var(--color-text-secondary)]">
                        <span className="num text-[var(--color-text-primary)] font-medium">
                          {formatScore(run)}
                        </span>
                        <span className="num">
                          {run.docs_clean}/{run.sample_count} clean files
                        </span>
                        <span className="num">{formatDuration(run.duration_ms)}</span>
                        {run.vision_model ? <span className="num">{run.vision_model}</span> : null}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          label="Inspect"
                          aria-label={`Inspect batch #${run.id}`}
                          href={href}
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          label="Edit"
                          aria-label={`Edit batch #${run.id}`}
                          onClick={() => {
                            setEditingRun(run);
                            setFormOpen(true);
                          }}
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          label="Delete"
                          aria-label={`Delete batch #${run.id}`}
                          onClick={() => setDeletingRun(run)}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </Card>
      </div>

      <BatchLogFormDialog
        isOpen={formOpen}
        editingRun={editingRun}
        users={users}
        onOpenChange={setFormOpen}
        onSaved={() => startTransition(() => router.refresh())}
      />

      <PruneBatchLogsDialog
        isOpen={pruneOpen}
        users={users}
        onOpenChange={setPruneOpen}
        onPruned={() => startTransition(() => router.refresh())}
      />

      <AlertDialog
        isOpen={deletingRun !== null}
        onOpenChange={(open) => {
          if (!open && !deletingPending) setDeletingRun(null);
        }}
        title={`Delete batch log #${deletingRun?.id ?? ''}?`}
        description={`${
          deletingRun?.label || deletingRun?.user_email
            ? `${deletingRun.label || deletingRun.user_email} — `
            : ''
        }This permanently deletes this batch log and its linked per-file pipeline logs.`}
        cancelLabel="Cancel"
        actionLabel={deletingPending ? 'Deleting…' : 'Delete batch'}
        actionVariant="destructive"
        isActionLoading={deletingPending}
        onAction={() => void confirmDelete()}
      />
    </section>
  );
}
