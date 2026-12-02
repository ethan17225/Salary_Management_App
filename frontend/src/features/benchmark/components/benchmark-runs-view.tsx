'use client';

import { useMemo, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { cn, formatDuration, formatUtcTimestamp, plural, withYearQuery } from '@/lib/utils';
import { formatScore, getRunStatusBadge, shortHash } from '../lib/format-benchmark';
import type { BenchmarkRunSummary } from '../types/benchmark-types';

const RUN_COMMAND = 'docker compose exec backend python -m scripts.run_benchmark --user <email>';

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
      <div className="mb-3">
        <Link
          className="inline-flex items-center gap-2 min-h-[44px] pl-2.5 pr-3.5 rounded text-muted no-underline font-medium text-[15px] transition-colors duration-150 hover:text-ink hover:bg-surface"
          href={withYearQuery('/paycheques/logs', yearParam)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M12.5 8h-9M7.5 4l-4 4 4 4"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Import logs
        </Link>
      </div>

      <div className="flex items-end justify-between gap-4 flex-wrap mb-5">
        <div>
          <p className="text-sm font-medium text-muted">Paycheques</p>
          <h1 className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-medium tracking-[-0.03em] leading-[1.15]">
            Benchmark
          </h1>
          <p className="text-[15px] text-muted mt-1 max-w-[62ch]">
            Labelled paystubs and cheques run through the import pipeline. Compare models and
            prompt changes by how many fields they read correctly.
          </p>
        </div>
        <button
          type="button"
          className="btn w-full sm:w-auto"
          disabled={isRefreshing}
          onClick={() => startTransition(() => router.refresh())}
        >
          {isRefreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      <div className="card p-0 overflow-hidden mb-4">
        <dl className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-line">
          <div className="p-4 border-r border-line lg:border-r-0">
            <dt className="text-[13px] text-muted">Batches</dt>
            <dd className="num text-[22px] font-medium mt-1">{metrics.total}</dd>
          </div>
          <div className="p-4">
            <dt className="text-[13px] text-muted">Latest score</dt>
            <dd className="num text-[22px] font-medium mt-1">
              {metrics.latest ? formatScore(metrics.latest) : '—'}
            </dd>
          </div>
          <div className="p-4 border-r border-line lg:border-r-0">
            <dt className="text-[13px] text-muted">Best score</dt>
            <dd className="num text-[22px] font-medium text-up mt-1">
              {metrics.best ? formatScore(metrics.best) : '—'}
              {metrics.best ? (
                <span className="text-[13px] text-muted font-normal"> · #{metrics.best.id}</span>
              ) : null}
            </dd>
          </div>
          <div className="p-4">
            <dt className="text-[13px] text-muted">Running now</dt>
            <dd className="num text-[22px] font-medium mt-1">{metrics.running}</dd>
          </div>
        </dl>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="px-4 py-3 border-b border-line text-[13px] text-muted">
          <span className="num text-ink font-medium">{runs.length}</span>{' '}
          {runs.length === 1 ? 'batch' : 'batches'}, newest first
        </div>

        {runs.length === 0 ? (
          <div className="p-8 text-center grid gap-3 justify-items-center">
            <p className="text-[15px] text-ink font-medium">No benchmark batches yet</p>
            <p className="text-sm text-muted max-w-[52ch]">
              Put sample files and a <code className="num">labels.json</code> in{' '}
              <code className="num">./benchmarks</code>, then run this from the project folder:
            </p>
            <code className="num text-[13px] bg-surface border border-line rounded-lg px-3 py-2 break-all">
              {RUN_COMMAND}
            </code>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table>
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
                    const badge = getRunStatusBadge(run.status);
                    return (
                      <tr key={run.id} className="hover:bg-bg/70 transition-colors duration-150">
                        <td className="align-top max-w-[280px]">
                          <Link
                            href={href}
                            className="num text-sm font-medium text-accent hover:underline"
                          >
                            #{run.id}
                          </Link>
                          <Link
                            href={href}
                            className="text-sm text-ink mt-0.5 break-words block hover:text-accent hover:underline"
                          >
                            {run.label ?? plural(run.sample_count, 'file')}
                          </Link>
                          <div className="num text-[13px] text-muted mt-0.5">
                            {formatUtcTimestamp(run.created_at)}
                          </div>
                        </td>
                        <td className="align-top">
                          <div className="num text-sm text-ink">
                            {run.vision_model ?? `${run.ocr_runtime ?? 'docker'} runtime`}
                          </div>
                          {run.prompt_sha256 ? (
                            <div className="num text-[13px] text-muted mt-0.5">
                              prompt {shortHash(run.prompt_sha256)}
                            </div>
                          ) : null}
                        </td>
                        <td className="num align-top text-right">
                          <div className="font-medium text-ink">{formatScore(run)}</div>
                          <div className="text-[13px] text-muted mt-0.5">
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
                          <span
                            className={cn(
                              'inline-flex items-center px-2.5 py-0.5 rounded-full text-[13px] font-medium whitespace-nowrap',
                              badge.className
                            )}
                          >
                            {badge.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <ul className="md:hidden list-none m-0 p-0 divide-y divide-line">
              {runs.map((run) => {
                const href = withYearQuery(`/benchmark/${run.id}`, yearParam);
                const badge = getRunStatusBadge(run.status);
                return (
                  <li key={run.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={href}
                          className="num text-sm font-medium text-accent hover:underline"
                        >
                          #{run.id}
                        </Link>
                        <p className="font-medium text-ink break-words mt-1">
                          {run.label ?? plural(run.sample_count, 'file')}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-[13px] font-medium shrink-0',
                          badge.className
                        )}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
                      <span className="num text-ink font-medium">{formatScore(run)}</span>
                      <span className="num">
                        {run.docs_clean}/{run.sample_count} clean files
                      </span>
                      <span className="num">{formatDuration(run.duration_ms)}</span>
                      {run.vision_model ? <span className="num">{run.vision_model}</span> : null}
                    </div>
                    <div className="mt-3">
                      <Link href={href} className="btn min-h-[40px] w-full text-sm">
                        Inspect batch
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
