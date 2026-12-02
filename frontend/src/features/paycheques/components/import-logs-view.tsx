'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Selector } from '@astryxdesign/core/Selector';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { PageHeader } from '@/components/layout/page-header';
import { plural } from '@/lib/utils';
import {
  formatBytes,
  formatDuration,
  formatUtcTimestamp,
  PARSER_LABELS,
  STAGE_LABELS,
  STEP_LABELS,
  withYearQuery,
} from '../lib/format-import-log';
import type {
  ImportLogFilterParams,
  ImportPipelineLogSummary,
} from '../types/import-log-types';

const STAGE_OPTIONS = [
  { value: '', label: 'All stages' },
  { value: 'parse', label: 'Parse' },
  { value: 'import', label: 'Import' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'ok', label: 'OK' },
  { value: 'error', label: 'Error' },
];

const PARSER_OPTIONS = [
  { value: '', label: 'All parsers' },
  { value: 'vision', label: 'Vision AI' },
  { value: 'pdf_text', label: 'PDF text' },
  { value: 'ocr', label: 'OCR scan' },
  { value: 'tabular', label: 'Spreadsheet' },
];

const WARNING_OPTIONS = [
  { value: '', label: 'Any' },
  { value: 'yes', label: 'With warnings' },
  { value: 'no', label: 'No warnings' },
];

function logBadgeVariant(entry: Pick<ImportPipelineLogSummary, 'status' | 'warning_count'>) {
  if (entry.status === 'error') return { variant: 'error' as const, label: 'Error' };
  if (entry.warning_count > 0) {
    return {
      variant: 'warning' as const,
      label: `${entry.warning_count} warning${entry.warning_count === 1 ? '' : 's'}`,
    };
  }
  return { variant: 'success' as const, label: 'OK' };
}

export function ImportLogsView({
  logs,
  initialFilters,
}: {
  logs: ImportPipelineLogSummary[];
  initialFilters?: ImportLogFilterParams;
}) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  const [fStage, setFStage] = useState(initialFilters?.stage || '');
  const [fStatus, setFStatus] = useState(initialFilters?.status || '');
  const [fParser, setFParser] = useState(initialFilters?.parser || '');
  const [fWarnings, setFWarnings] = useState(initialFilters?.warnings || '');
  const [fSearch, setFSearch] = useState(initialFilters?.q || '');
  const yearParam = initialFilters?.year;

  useEffect(() => {
    setFStage(initialFilters?.stage || '');
    setFStatus(initialFilters?.status || '');
    setFParser(initialFilters?.parser || '');
    setFWarnings(initialFilters?.warnings || '');
    setFSearch(initialFilters?.q || '');
  }, [
    initialFilters?.stage,
    initialFilters?.status,
    initialFilters?.parser,
    initialFilters?.warnings,
    initialFilters?.q,
  ]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (yearParam) params.set('year', yearParam);
    if (fStage) params.set('stage', fStage);
    if (fStatus) params.set('status', fStatus);
    if (fParser) params.set('parser', fParser);
    if (fWarnings) params.set('warnings', fWarnings);
    if (fSearch.trim()) params.set('q', fSearch.trim());
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [yearParam, fStage, fStatus, fParser, fWarnings, fSearch]);

  const metrics = useMemo(() => {
    let clean = 0;
    let withWarnings = 0;
    let errors = 0;
    for (const log of logs) {
      if (log.status === 'error') errors++;
      else if (log.warning_count > 0) withWarnings++;
      else clean++;
    }
    return { total: logs.length, clean, withWarnings, errors };
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = fSearch.trim().toLowerCase();
    return logs.filter((entry) => {
      if (fStage && entry.stage !== fStage) return false;
      if (fStatus && entry.status !== fStatus) return false;
      if (fParser && entry.parser_used !== fParser) return false;
      if (fWarnings === 'yes' && entry.warning_count === 0) return false;
      if (fWarnings === 'no' && entry.warning_count > 0) return false;
      if (q) {
        const haystack = [
          `#${entry.id}`,
          String(entry.id),
          entry.parse_log_id ? `#${entry.parse_log_id}` : '',
          entry.benchmark_run_id ? `benchmark #${entry.benchmark_run_id}` : '',
          entry.filename ?? '',
          entry.vision_model ?? '',
          entry.ocr_runtime ?? '',
          entry.parser_used ?? '',
          entry.detected_mime ?? '',
          entry.error_message ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [logs, fStage, fStatus, fParser, fWarnings, fSearch]);

  const isFiltered = Boolean(fStage || fStatus || fParser || fWarnings || fSearch.trim());
  const paychequesHref = withYearQuery('/paycheques', yearParam);

  function clearFilters() {
    setFStage('');
    setFStatus('');
    setFParser('');
    setFWarnings('');
    setFSearch('');
  }

  return (
    <section>
      <PageHeader
        title="Import logs"
        subtitle="Inspect parser outputs, AI extractions, warnings, and linked imports saved on this server."
        backLink={{ href: paychequesHref, label: 'Paycheques' }}
        actions={
          <>
            <Button
              variant="secondary"
              label="Benchmark runs"
              href={withYearQuery('/benchmark', yearParam)}
            />
            <Button
              type="button"
              variant="secondary"
              label={isRefreshing ? 'Refreshing…' : 'Refresh'}
              isLoading={isRefreshing}
              onClick={() => startTransition(() => router.refresh())}
            />
          </>
        }
      />

      <div className="mb-4">
        <Card padding={0}>
          <dl className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-border)]">
            <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
              <dt className="text-[13px] text-[var(--color-text-secondary)]">Logged runs</dt>
              <dd className="num text-[22px] font-semibold mt-1">{metrics.total}</dd>
            </div>
            <div className="p-4">
              <dt className="text-[13px] text-[var(--color-text-secondary)]">Clean</dt>
              <dd className="num text-[22px] font-semibold text-[var(--up)] mt-1">
                {metrics.clean}
              </dd>
            </div>
            <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
              <dt className="text-[13px] text-[var(--color-text-secondary)]">With warnings</dt>
              <dd className="num text-[22px] font-semibold text-[var(--warn)] mt-1">
                {metrics.withWarnings}
              </dd>
            </div>
            <div className="p-4">
              <dt className="text-[13px] text-[var(--color-text-secondary)]">Errors</dt>
              <dd className="num text-[22px] font-semibold text-[var(--down)] mt-1">
                {metrics.errors}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card padding={4}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-2">
            <Selector
              label="Stage"
              options={STAGE_OPTIONS}
              value={fStage}
              onChange={(v) => setFStage(v ?? '')}
              width="100%"
            />
          </div>
          <div className="lg:col-span-2">
            <Selector
              label="Status"
              options={STATUS_OPTIONS}
              value={fStatus}
              onChange={(v) => setFStatus(v ?? '')}
              width="100%"
            />
          </div>
          <div className="lg:col-span-2">
            <Selector
              label="Parser"
              options={PARSER_OPTIONS}
              value={fParser}
              onChange={(v) => setFParser(v ?? '')}
              width="100%"
            />
          </div>
          <div className="lg:col-span-2">
            <Selector
              label="Warnings"
              options={WARNING_OPTIONS}
              value={fWarnings}
              onChange={(v) => setFWarnings(v ?? '')}
              width="100%"
            />
          </div>
          <div className={isFiltered ? 'sm:col-span-2 lg:col-span-3' : 'sm:col-span-2 lg:col-span-4'}>
            <TextInput
              type="search"
              label="Search"
              startIcon="search"
              hasClear
              autoComplete="off"
              value={fSearch}
              onChange={setFSearch}
              placeholder="Filename, model, error, #ID…"
              width="100%"
            />
          </div>
          {isFiltered ? (
            <div className="lg:col-span-1 flex lg:justify-end">
              <Button variant="ghost" label="Clear" onClick={clearFilters} />
            </div>
          ) : null}
        </div>
      </Card>

      <div className="mt-4">
        <Card padding={0}>
          <div className="px-4 py-3 border-b border-[var(--color-border)] flex items-center justify-between gap-2 text-[13px] text-[var(--color-text-secondary)]">
            <span>
              Showing{' '}
              <span className="num text-[var(--color-text-primary)] font-medium">
                {filteredLogs.length}
              </span>{' '}
              of{' '}
              <span className="num text-[var(--color-text-primary)] font-medium">
                {plural(logs.length, 'run')}
              </span>
            </span>
          </div>

          {filteredLogs.length === 0 ? (
            <div className="p-8">
              <EmptyState
                title={logs.length === 0 ? 'No import runs recorded yet' : 'No matching import logs'}
                description={
                  logs.length === 0
                    ? 'Upload a paystub PDF, cheque photo, or spreadsheet in Paycheques to start recording step traces.'
                    : 'Try broadening your stage, parser, or search filters.'
                }
                actions={
                  isFiltered ? (
                    <Button variant="secondary" label="Clear filters" onClick={clearFilters} />
                  ) : (
                    <Button variant="primary" label="Go to paycheques" href={paychequesHref} />
                  )
                }
              />
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto payday-scroll">
                <table className="payday-table">
                  <thead>
                    <tr>
                      <th>Run</th>
                      <th>Document</th>
                      <th>Pipeline</th>
                      <th>Status</th>
                      <th className="text-right">Rows</th>
                      <th className="text-right">Duration</th>
                      <th>Recorded</th>
                      <th className="text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.map((entry) => {
                      const detailHref = withYearQuery(`/paycheques/logs/${entry.id}`, yearParam);
                      const badge = logBadgeVariant(entry);
                      const title =
                        entry.filename ??
                        (entry.stage === 'import' ? 'Paycheque import commit' : 'Uploaded file');

                      return (
                        <tr
                          key={entry.id}
                          className="hover:bg-[var(--color-background-muted)]/60 transition-colors duration-150"
                        >
                          <td className="align-top">
                            <Link
                              href={detailHref}
                              className="num text-sm font-medium text-[var(--color-text-accent)] hover:underline"
                            >
                              #{entry.id}
                            </Link>
                            <div className="text-[12px] text-[var(--color-text-secondary)] mt-0.5">
                              {STAGE_LABELS[entry.stage]}
                              {entry.parse_log_id ? (
                                <span className="num"> · from #{entry.parse_log_id}</span>
                              ) : null}
                            </div>
                            {entry.benchmark_run_id ? (
                              <Link
                                href={withYearQuery(`/benchmark/${entry.benchmark_run_id}`, yearParam)}
                                className="num text-[12px] text-[var(--color-text-accent)] hover:underline block mt-0.5"
                              >
                                Benchmark #{entry.benchmark_run_id}
                              </Link>
                            ) : null}
                          </td>
                          <td className="align-top max-w-[280px]">
                            <Link
                              href={detailHref}
                              className="font-medium text-[var(--color-text-primary)] hover:text-[var(--color-text-accent)] hover:underline break-words block"
                            >
                              {title}
                            </Link>
                            <div className="text-[12px] text-[var(--color-text-secondary)] mt-0.5 truncate">
                              {entry.error_message
                                ? entry.error_message
                                : entry.file_size_bytes !== null
                                  ? `${formatBytes(entry.file_size_bytes)}${
                                      entry.detected_mime ? ` · ${entry.detected_mime}` : ''
                                    }`
                                  : entry.step_names.map((s) => STEP_LABELS[s] ?? s).join(', ') ||
                                    'Commit batch'}
                            </div>
                          </td>
                          <td className="align-top">
                            <div className="text-sm">
                              {entry.parser_used
                                ? PARSER_LABELS[entry.parser_used]
                                : STAGE_LABELS[entry.stage]}
                              {entry.used_llm_fallback ? ' + LLM' : ''}
                            </div>
                            <div className="text-[12px] text-[var(--color-text-secondary)] mt-0.5">
                              {entry.vision_model
                                ? entry.vision_model
                                : entry.ocr_runtime
                                  ? `${entry.ocr_runtime} runtime`
                                  : `${entry.step_names.length} step${entry.step_names.length === 1 ? '' : 's'}`}
                            </div>
                          </td>
                          <td className="align-top">
                            <Badge variant={badge.variant} label={badge.label} />
                          </td>
                          <td className="num align-top text-right">{entry.row_count}</td>
                          <td className="num align-top text-right">
                            {formatDuration(entry.duration_ms)}
                          </td>
                          <td className="num align-top text-[12px] text-[var(--color-text-secondary)]">
                            {formatUtcTimestamp(entry.created_at)}
                          </td>
                          <td className="align-top text-right">
                            <Button
                              variant="secondary"
                              size="sm"
                              label="Inspect"
                              href={detailHref}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <ul className="md:hidden list-none m-0 p-0 divide-y divide-[var(--color-border)]">
                {filteredLogs.map((entry) => {
                  const detailHref = withYearQuery(`/paycheques/logs/${entry.id}`, yearParam);
                  const badge = logBadgeVariant(entry);
                  const title =
                    entry.filename ??
                    (entry.stage === 'import' ? 'Paycheque import commit' : 'Uploaded file');

                  return (
                    <li key={entry.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              href={detailHref}
                              className="num text-sm font-medium text-[var(--color-text-accent)] hover:underline"
                            >
                              #{entry.id}
                            </Link>
                            <Text as="span" type="supporting" color="secondary" size="sm">
                              {STAGE_LABELS[entry.stage]}
                              {entry.parser_used ? ` · ${PARSER_LABELS[entry.parser_used]}` : ''}
                              {entry.benchmark_run_id ? ` · Benchmark #${entry.benchmark_run_id}` : ''}
                            </Text>
                          </div>
                          <Link
                            href={detailHref}
                            className="font-medium text-[var(--color-text-primary)] hover:text-[var(--color-text-accent)] hover:underline break-words block mt-1"
                          >
                            {title}
                          </Link>
                        </div>
                        <Badge variant={badge.variant} label={badge.label} />
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[var(--color-text-secondary)]">
                        <span className="num">{formatDuration(entry.duration_ms)}</span>
                        <span className="num">{plural(entry.row_count, 'row')}</span>
                        {entry.vision_model ? <span>{entry.vision_model}</span> : null}
                        <span className="num">{formatUtcTimestamp(entry.created_at)}</span>
                      </div>

                      {entry.error_message ? (
                        <p className="text-[13px] text-[var(--down)] mt-2 break-words">
                          {entry.error_message}
                        </p>
                      ) : null}

                      <div className="mt-3">
                        <Button
                          variant="secondary"
                          size="sm"
                          width="100%"
                          label="Inspect log"
                          href={detailHref}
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
    </section>
  );
}
