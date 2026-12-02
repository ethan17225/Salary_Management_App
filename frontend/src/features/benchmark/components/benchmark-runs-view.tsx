'use client';

import { useMemo, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { formatDuration, formatUtcTimestamp, plural, withYearQuery } from '@/lib/utils';
import { PageHeader } from '@/components/layout/page-header';
import { formatScore, shortHash } from '../lib/format-benchmark';
import type { BenchmarkRunStatus, BenchmarkRunSummary } from '../types/benchmark-types';

const RUN_COMMAND = 'docker compose exec backend python -m scripts.run_benchmark --user <email>';

function runStatusBadge(status: BenchmarkRunStatus) {
  if (status === 'ok') return { variant: 'success' as const, label: 'Finished' };
  if (status === 'error') return { variant: 'error' as const, label: 'Failed' };
  return { variant: 'neutral' as const, label: 'Running' };
}

export function BenchmarkRunsView({
  runs,
  yearParam,
}: {
  runs: BenchmarkRunSummary[];
  yearParam?: string;
}) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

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

  return (
    <section>
      <PageHeader
        title="Benchmark"
        subtitle="Labelled paystubs and cheques run through the import pipeline. Compare models and prompt changes."
        backLink={{ href: withYearQuery('/paycheques/logs', yearParam), label: 'Import logs' }}
        actions={
          <Button
            type="button"
            variant="secondary"
            label={isRefreshing ? 'Refreshing…' : 'Refresh'}
            isLoading={isRefreshing}
            onClick={() => startTransition(() => router.refresh())}
          />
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

      <Card padding={0}>
        <div className="px-4 py-3 border-b border-[var(--color-border)] text-[13px] text-[var(--color-text-secondary)]">
          <span className="num text-[var(--color-text-primary)] font-medium">{runs.length}</span>{' '}
          {runs.length === 1 ? 'batch' : 'batches'}, newest first
        </div>

        {runs.length === 0 ? (
          <div className="p-8 grid gap-3 justify-items-center text-center">
            <EmptyState
              isCompact
              title="No benchmark batches yet"
              description="Put sample files and a labels.json in ./benchmarks, then run the benchmark CLI command."
            />
            <code className="num text-[13px] bg-[var(--color-background-muted)] border border-[var(--color-border)] rounded-[var(--radius-element,10px)] px-3 py-2 break-all">
              {RUN_COMMAND}
            </code>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto payday-scroll">
              <table className="payday-table">
                <thead>
                  <tr>
                    <th>Batch</th>
                    <th>Model</th>
                    <th className="text-right">Fields right</th>
                    <th className="text-right">Clean files</th>
                    <th className="text-right">Duration</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((run) => {
                    const href = withYearQuery(`/benchmark/${run.id}`, yearParam);
                    const badge = runStatusBadge(run.status);
                    return (
                      <tr
                        key={run.id}
                        className="hover:bg-[var(--color-background-muted)]/60 transition-colors duration-150"
                      >
                        <td className="align-top max-w-[280px]">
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
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <ul className="md:hidden list-none m-0 p-0 divide-y divide-[var(--color-border)]">
              {runs.map((run) => {
                const href = withYearQuery(`/benchmark/${run.id}`, yearParam);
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
                    <div className="mt-3">
                      <Button
                        variant="secondary"
                        size="sm"
                        width="100%"
                        label="Inspect batch"
                        href={href}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Card>
    </section>
  );
}
