'use client';

import { useMemo, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { cn, formatDuration, formatUtcTimestamp, plural, withYearQuery } from '@/lib/utils';
import {
  FIELD_LABELS,
  FIELD_ORDER,
  formatScore,
  formatValue,
  getRunStatusBadge,
  PARSER_LABELS,
  shortHash,
} from '../lib/format-benchmark';
import type { BenchmarkResult, BenchmarkRunDetail } from '../types/benchmark-types';

const PILL = 'text-[13px] font-medium py-0.5 px-2.5 rounded-full bg-white/12 text-[#dbe5e9]';

function ResultCell({ result, field }: { result: BenchmarkResult; field: string }) {
  if (!(field in result.expected)) {
    return <span className="text-muted">·</span>;
  }
  const miss = result.misses[field];
  if (!miss) {
    return <span className="num text-ink">{formatValue(result.actual[field])}</span>;
  }
  return (
    <span className="grid">
      <span className="num font-medium text-down">{formatValue(miss.actual)}</span>
      <span className="num text-[12px] text-muted">expected {formatValue(miss.expected)}</span>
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
  const [isRefreshing, startTransition] = useTransition();
  const badge = getRunStatusBadge(run.status);
  const listHref = withYearQuery('/benchmark', yearParam);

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
    withYearQuery(`/benchmark/${run.id}/logs/${logId}`, yearParam);

  return (
    <section>
      <div className="flex items-center justify-between gap-4 flex-wrap mb-[18px]">
        <Link
          className="inline-flex items-center gap-2 min-h-[44px] pl-2.5 pr-3.5 rounded text-muted no-underline font-medium text-[15px] transition-colors duration-150 hover:text-ink hover:bg-surface"
          href={listHref}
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
          All batches
        </Link>
        <button
          type="button"
          className="btn"
          disabled={isRefreshing}
          onClick={() => startTransition(() => router.refresh())}
        >
          {isRefreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      <div className="hero">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn('num', PILL)}>Batch #{run.id}</span>
            <span
              className={cn(
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-[13px] font-medium',
                badge.className
              )}
            >
              {badge.label}
            </span>
            {run.ocr_runtime ? <span className={PILL}>{run.ocr_runtime}</span> : null}
            {run.vision_model ? <span className={cn('num', PILL)}>{run.vision_model}</span> : null}
            {run.prompt_sha256 ? (
              <span className={cn('num', PILL)} title={run.prompt_sha256}>
                prompt {shortHash(run.prompt_sha256)}
              </span>
            ) : null}
          </div>

          <h1 className="text-[clamp(1.5rem,3vw,2.25rem)] font-medium tracking-[-0.03em] leading-[1.18] mt-3 break-words">
            {run.label ?? `Batch #${run.id}`}
          </h1>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[#b9c8ce]">
            <span className="num">Started {formatUtcTimestamp(run.created_at)}</span>
            {run.finished_at ? (
              <span className="num">Finished {formatUtcTimestamp(run.finished_at)}</span>
            ) : null}
          </div>
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-x-6 gap-y-3 border-t md:border-t-0 md:border-l border-white/15 pt-4 md:pt-0 md:pl-6 shrink-0">
          <div>
            <dt className="text-[13px] text-[#b9c8ce]">Fields right</dt>
            <dd className="num text-[22px] font-medium mt-0.5">{formatScore(run)}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-[#b9c8ce]">Fields</dt>
            <dd className="num text-[22px] font-medium mt-0.5">
              {run.field_correct}/{run.field_total}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-[#b9c8ce]">Clean files</dt>
            <dd className="num text-[22px] font-medium mt-0.5">
              {run.docs_clean}/{run.sample_count}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-[#b9c8ce]">Duration</dt>
            <dd className="num text-[22px] font-medium mt-0.5">
              {formatDuration(run.duration_ms)}
            </dd>
          </div>
        </dl>
      </div>

      {run.error_message ? (
        <div
          role="alert"
          className="mt-4 rounded-[var(--r-lg)] border border-[#f2c8c4] bg-[#fdf1f0] px-5 py-4 text-down"
        >
          <p className="font-medium">Batch stopped early</p>
          <p className="text-sm mt-1 break-words">{run.error_message}</p>
        </div>
      ) : null}

      {run.status === 'running' ? (
        <p className="mt-4 text-sm text-muted">
          This batch is still running. Refresh to see files as they finish.
        </p>
      ) : null}

      <section className="card mt-4 grid gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-[17px] font-medium">Misses by field</h2>
          <span className="num text-[13px] text-muted">
            {plural(run.results.length, 'file')} · {formatDuration(avgMs)} per file on average
          </span>
        </div>
        {missesByField.length === 0 ? (
          <p className="text-sm text-up">Every scored field matched.</p>
        ) : (
          <ul className="list-none m-0 p-0 flex flex-wrap gap-2 text-[13px]">
            {missesByField.map(([field, count]) => (
              <li
                key={field}
                className="px-2.5 py-1 rounded-lg bg-[#fdf1f0] text-down border border-[#f2c8c4]"
              >
                {FIELD_LABELS[field] ?? field}: <span className="num font-medium">{count}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-0 overflow-hidden mt-4">
        <div className="px-[22px] py-4 border-b border-line flex items-center justify-between gap-2">
          <h2 className="text-[17px] font-medium">Results</h2>
          <span className="text-[13px] text-muted">
            Red cells are wrong; <span aria-hidden="true">·</span> means not scored. Open a file
            for its pipeline log.
          </span>
        </div>

        {run.results.length === 0 ? (
          <p className="p-[22px] text-sm text-muted">No files finished yet.</p>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="text-sm [&_td]:px-3 [&_th]:px-3 [&_th]:whitespace-nowrap">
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
                    <tr key={r.file} className="hover:bg-bg/70 transition-colors duration-150">
                      <td className="align-top max-w-[220px]">
                        {r.log_id ? (
                          <Link
                            href={logHref(r.log_id)}
                            className="font-medium text-accent hover:underline break-words block"
                            title="Open pipeline log"
                          >
                            {r.file}
                          </Link>
                        ) : (
                          <span className="font-medium text-ink break-words block">{r.file}</span>
                        )}
                        <span className="text-[13px] text-muted">
                          {r.parser_used ? PARSER_LABELS[r.parser_used] : 'No parser'} ·{' '}
                          <span className="num">{formatDuration(r.duration_ms)}</span>
                        </span>
                        {r.error ? (
                          <span className="text-[13px] text-down block mt-1 break-words">
                            {r.error}
                          </span>
                        ) : null}
                        {r.warnings.map((w) => (
                          <span key={w} className="text-[13px] text-[#92400e] block mt-1">
                            {w}
                          </span>
                        ))}
                      </td>
                      <td
                        className={cn(
                          'num align-top text-right font-medium',
                          r.field_correct === r.field_total && !r.error ? 'text-up' : 'text-down'
                        )}
                      >
                        {r.field_correct}/{r.field_total}
                      </td>
                      {fields.map((f) => (
                        <td key={f} className={cn('align-top', r.misses[f] && 'bg-[#fdf1f0]')}>
                          <ResultCell result={r} field={f} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="lg:hidden list-none m-0 p-0 divide-y divide-line">
              {run.results.map((r) => {
                const misses = Object.entries(r.misses);
                return (
                  <li key={r.file} className="p-4 grid gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-ink break-words">{r.file}</p>
                        <p className="text-[13px] text-muted">
                          {r.parser_used ? PARSER_LABELS[r.parser_used] : 'No parser'} ·{' '}
                          <span className="num">{formatDuration(r.duration_ms)}</span>
                        </p>
                      </div>
                      <span
                        className={cn(
                          'num font-medium shrink-0',
                          misses.length === 0 && !r.error ? 'text-up' : 'text-down'
                        )}
                      >
                        {r.field_correct}/{r.field_total}
                      </span>
                    </div>
                    {r.error ? <p className="text-[13px] text-down break-words">{r.error}</p> : null}
                    {misses.length > 0 ? (
                      <ul className="m-0 pl-4 text-[13px] text-down">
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
                      <p key={w} className="text-[13px] text-[#92400e]">
                        {w}
                      </p>
                    ))}
                    {r.log_id ? (
                      <Link href={logHref(r.log_id)} className="btn min-h-[40px] w-full text-sm">
                        Open pipeline log
                      </Link>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </section>
  );
}
