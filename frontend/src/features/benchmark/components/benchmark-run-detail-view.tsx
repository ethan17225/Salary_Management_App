'use client';

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { PageHeader } from '@/components/layout/page-header';
import { useDialogs } from '@/components/ui/dialog-provider';
import { cn, formatDuration, formatUtcTimestamp, plural, withYearQuery } from '@/lib/utils';
import { deleteBatchLogAction } from '../actions/benchmark-actions';
import {
  FIELD_LABELS,
  FIELD_ORDER,
  formatScore,
  formatValue,
  PARSER_LABELS,
  shortHash,
} from '../lib/format-benchmark';
import type {
  BenchmarkResult,
  BenchmarkRunDetail,
  BenchmarkRunStatus,
} from '../types/benchmark-types';
import { BatchLogFormDialog } from './batch-log-dialogs';

function runStatusBadge(status: BenchmarkRunStatus) {
  if (status === 'ok') return { variant: 'success' as const, label: 'Finished' };
  if (status === 'error') return { variant: 'error' as const, label: 'Failed' };
  return { variant: 'neutral' as const, label: 'Running' };
}

function ResultCell({ result, field }: { result: BenchmarkResult; field: string }) {
  if (!(field in result.expected)) {
    return <span className="text-[var(--color-text-secondary)]">·</span>;
  }
  const miss = result.misses[field];
  if (!miss) {
    return <span className="num">{formatValue(result.actual[field])}</span>;
  }
  return (
    <span className="grid">
      <span className="num font-medium text-[var(--down)]">{formatValue(miss.actual)}</span>
      <span className="num text-[12px] text-[var(--color-text-secondary)]">
        expected {formatValue(miss.expected)}
      </span>
    </span>
  );
}

export function BenchmarkRunDetailView({
  run,
  yearParam,
}: {
  run: BenchmarkRunDetail;
  yearParam?: string;
}) {
  const router = useRouter();
  const { toast } = useDialogs();
  const [isRefreshing, startTransition] = useTransition();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const badge = runStatusBadge(run.status);
  const listHref = withYearQuery('/system/batch-logs', yearParam);

  const { fields, missesByField } = useMemo(() => {
    const scored = new Set(run.results.flatMap((r) => Object.keys(r.expected)));
    const counts = new Map<string, number>();
    for (const r of run.results) {
      for (const f of Object.keys(r.misses)) counts.set(f, (counts.get(f) ?? 0) + 1);
    }
    return {
      fields: [
        ...FIELD_ORDER.filter((f) => scored.has(f)),
        ...[...scored].filter((f) => !FIELD_ORDER.includes(f)),
      ],
      missesByField: [...counts.entries()].sort((a, b) => b[1] - a[1]),
    };
  }, [run.results]);

  const avgMs = run.results.length
    ? Math.round(run.results.reduce((acc, r) => acc + r.duration_ms, 0) / run.results.length)
    : 0;
  const logHref = (logId: number) =>
    withYearQuery(`/system/batch-logs/${run.id}/logs/${logId}`, yearParam);

  async function handleDelete() {
    if (deleting) return;
    setDeleting(true);
    const res = await deleteBatchLogAction(run.id);
    setDeleting(false);
    if (!res.success) {
      toast(res.error);
      return;
    }
    toast('Batch log deleted');
    setDeleteOpen(false);
    router.push(listHref);
    router.refresh();
  }

  return (
    <section>
      <PageHeader
        title={run.label ?? `Batch #${run.id}`}
        backLink={{ href: listHref, label: 'Batch logs' }}
        leading={
          <HStack gap={1.5} wrap="wrap">
            <Badge label={`Batch #${run.id}`} />
            <Badge variant={badge.variant} label={badge.label} />
            {run.ocr_runtime ? <Badge label={run.ocr_runtime} /> : null}
            {run.vision_model ? <Badge label={run.vision_model} /> : null}
            {run.prompt_sha256 ? <Badge label={`prompt ${shortHash(run.prompt_sha256)}`} /> : null}
          </HStack>
        }
        subtitle={
          <span className="inline-flex flex-wrap gap-x-4 gap-y-1 num">
            <span>{run.user_email ?? `User #${run.user_id}`}</span>
            <span>Started {formatUtcTimestamp(run.created_at)}</span>
            {run.finished_at ? <span>Finished {formatUtcTimestamp(run.finished_at)}</span> : null}
          </span>
        }
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              label={isRefreshing ? 'Refreshing…' : 'Refresh'}
              isLoading={isRefreshing}
              onClick={() => startTransition(() => router.refresh())}
            />
            <Button
              type="button"
              variant="secondary"
              label="Edit batch"
              onClick={() => setEditOpen(true)}
            />
            <Button
              type="button"
              variant="destructive"
              label="Delete batch"
              onClick={() => setDeleteOpen(true)}
            />
          </>
        }
      />

      <Card padding={0}>
        <dl className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-border)]">
          <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
            <dt className="text-[13px] text-[var(--color-text-secondary)]">Fields right</dt>
            <dd className="num text-[22px] font-semibold mt-1">{formatScore(run)}</dd>
          </div>
          <div className="p-4">
            <dt className="text-[13px] text-[var(--color-text-secondary)]">Fields</dt>
            <dd className="num text-[22px] font-semibold mt-1">
              {run.field_correct}/{run.field_total}
            </dd>
          </div>
          <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
            <dt className="text-[13px] text-[var(--color-text-secondary)]">Clean files</dt>
            <dd className="num text-[22px] font-semibold mt-1">
              {run.docs_clean}/{run.sample_count}
            </dd>
          </div>
          <div className="p-4">
            <dt className="text-[13px] text-[var(--color-text-secondary)]">Duration</dt>
            <dd className="num text-[22px] font-semibold mt-1">
              {formatDuration(run.duration_ms)}
            </dd>
          </div>
        </dl>
      </Card>

      {run.error_message ? (
        <div className="mt-4">
          <Banner status="error" title="Batch stopped early" description={run.error_message} />
        </div>
      ) : null}

      {run.status === 'running' ? (
        <div className="mt-4">
          <Banner
            status="info"
            title="This batch is still running"
            description="Refresh to see files as they finish."
          />
        </div>
      ) : null}

      <div className="mt-4">
        <Card padding={5}>
          <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
            <Heading level={3} weight="semibold">
              Misses by field
            </Heading>
            <Text type="supporting" color="secondary" hasTabularNumbers>
              {plural(run.results.length, 'file')} · {formatDuration(avgMs)} per file on average
            </Text>
          </div>
          {missesByField.length === 0 ? (
            <Badge variant="success" label="Every scored field matched" />
          ) : (
            <HStack gap={1.5} wrap="wrap">
              {missesByField.map(([field, count]) => (
                <Badge
                  key={field}
                  variant="error"
                  label={`${FIELD_LABELS[field] ?? field}: ${count}`}
                />
              ))}
            </HStack>
          )}
        </Card>
      </div>

      <div className="mt-4">
        <Card padding={0}>
          <div className="px-5 py-4 border-b border-[var(--color-border)] flex items-center justify-between gap-2 flex-wrap">
            <Heading level={3} weight="semibold">
              Results
            </Heading>
            <Text type="supporting" color="secondary">
              Red cells are wrong; · means not scored. Open a file for its pipeline log.
            </Text>
          </div>

          {run.results.length === 0 ? (
            <div className="p-5">
              <Text as="p" type="supporting" color="secondary">
                No files finished yet.
              </Text>
            </div>
          ) : (
            <>
              <div className="hidden lg:block overflow-x-auto payday-scroll">
                <table className="payday-table text-sm [&_td]:px-3 [&_th]:px-3 [&_th]:whitespace-nowrap">
                  <thead>
                    <tr>
                      <th>File</th>
                      <th className="text-right">Right</th>
                      {fields.map((f) => (
                        <th key={f}>{FIELD_LABELS[f] ?? f}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {run.results.map((r) => (
                      <tr
                        key={r.file}
                        className="hover:bg-[var(--color-background-muted)]/60 transition-colors duration-150"
                      >
                        <td className="align-top max-w-[220px]">
                          {r.log_id ? (
                            <Link
                              href={logHref(r.log_id)}
                              className="font-medium text-[var(--color-text-accent)] hover:underline break-words block"
                              title="Open pipeline log"
                            >
                              {r.file}
                            </Link>
                          ) : (
                            <span className="font-medium break-words block">{r.file}</span>
                          )}
                          <span className="text-[12px] text-[var(--color-text-secondary)]">
                            {r.parser_used ? PARSER_LABELS[r.parser_used] : 'No parser'} ·{' '}
                            <span className="num">{formatDuration(r.duration_ms)}</span>
                          </span>
                          {r.error ? (
                            <span className="text-[12px] text-[var(--down)] block mt-1 break-words">
                              {r.error}
                            </span>
                          ) : null}
                          {r.warnings.map((w) => (
                            <span key={w} className="text-[12px] text-[var(--warn)] block mt-1">
                              {w}
                            </span>
                          ))}
                        </td>
                        <td
                          className={cn(
                            'num align-top text-right font-semibold',
                            r.field_correct === r.field_total && !r.error
                              ? 'text-[var(--up)]'
                              : 'text-[var(--down)]'
                          )}
                        >
                          {r.field_correct}/{r.field_total}
                        </td>
                        {fields.map((f) => (
                          <td key={f} className={cn('align-top', r.misses[f] && 'bg-red-500/5')}>
                            <ResultCell result={r} field={f} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="lg:hidden list-none m-0 p-0 divide-y divide-[var(--color-border)]">
                {run.results.map((r) => {
                  const misses = Object.entries(r.misses);
                  return (
                    <li key={r.file} className="p-4 grid gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium break-words">{r.file}</p>
                          <p className="text-[13px] text-[var(--color-text-secondary)]">
                            {r.parser_used ? PARSER_LABELS[r.parser_used] : 'No parser'} ·{' '}
                            <span className="num">{formatDuration(r.duration_ms)}</span>
                          </p>
                        </div>
                        <span
                          className={cn(
                            'num font-semibold shrink-0',
                            misses.length === 0 && !r.error
                              ? 'text-[var(--up)]'
                              : 'text-[var(--down)]'
                          )}
                        >
                          {r.field_correct}/{r.field_total}
                        </span>
                      </div>
                      {r.error ? (
                        <p className="text-[13px] text-[var(--down)] break-words">{r.error}</p>
                      ) : null}
                      {misses.length > 0 ? (
                        <ul className="m-0 pl-4 text-[13px] text-[var(--down)]">
                          {misses.map(([field, miss]) => (
                            <li key={field}>
                              {FIELD_LABELS[field] ?? field}:{' '}
                              <span className="num">{formatValue(miss.actual)}</span>, expected{' '}
                              <span className="num">{formatValue(miss.expected)}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {r.warnings.map((w) => (
                        <p key={w} className="text-[13px] text-[var(--warn)]">
                          {w}
                        </p>
                      ))}
                      {r.log_id ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          width="100%"
                          label="Open pipeline log"
                          href={logHref(r.log_id)}
                        />
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </Card>
      </div>

      <BatchLogFormDialog
        isOpen={editOpen}
        editingRun={run}
        onOpenChange={setEditOpen}
        onSaved={() => startTransition(() => router.refresh())}
      />

      <Dialog
        isOpen={deleteOpen}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteOpen(false);
        }}
        width={420}
        purpose="required"
        padding={5}
      >
        <div className="grid gap-4">
          <DialogHeader
            title={`Delete batch log #${run.id}?`}
            subtitle={run.label || run.user_email || undefined}
            onOpenChange={(open) => {
              if (!open && !deleting) setDeleteOpen(false);
            }}
          />
          <Text as="p" color="secondary">
            This permanently deletes this batch log and its linked per-file pipeline logs.
          </Text>
          <Divider />
          <HStack gap={2} hAlign="end">
            <Button
              type="button"
              variant="secondary"
              label="Cancel"
              isDisabled={deleting}
              onClick={() => setDeleteOpen(false)}
            />
            <Button
              type="button"
              variant="destructive"
              label={deleting ? 'Deleting…' : 'Delete batch'}
              isLoading={deleting}
              onClick={() => void handleDelete()}
            />
          </HStack>
        </div>
      </Dialog>
    </section>
  );
}
