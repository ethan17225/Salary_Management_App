'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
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
import { plural } from '@/lib/utils';
import { deleteImportLogAction } from '../actions/import-log-actions';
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
import {
  ImportLogFormDialog,
  PruneImportLogsDialog,
  type SimpleUserOption,
} from './import-log-dialogs';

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
  users = [],
  initialFilters,
}: {
  logs: ImportPipelineLogSummary[];
  users?: SimpleUserOption[];
  initialFilters?: ImportLogFilterParams;
}) {
  const router = useRouter();
  const { toast } = useDialogs();
  const [isRefreshing, startTransition] = useTransition();

  const [fStage, setFStage] = useState(initialFilters?.stage || '');
  const [fStatus, setFStatus] = useState(initialFilters?.status || '');
  const [fParser, setFParser] = useState(initialFilters?.parser || '');
  const [fWarnings, setFWarnings] = useState(initialFilters?.warnings || '');
  const [fUserId, setFUserId] = useState(initialFilters?.userId || '');
  const [fSearch, setFSearch] = useState(initialFilters?.q || '');
  const yearParam = initialFilters?.year;

  const [formOpen, setFormOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<ImportPipelineLogSummary | null>(null);
  const [pruneOpen, setPruneOpen] = useState(false);
  const [deletingLog, setDeletingLog] = useState<ImportPipelineLogSummary | null>(null);
  const [deletingPending, setDeletingPending] = useState(false);

  useEffect(() => {
    setFStage(initialFilters?.stage || '');
    setFStatus(initialFilters?.status || '');
    setFParser(initialFilters?.parser || '');
    setFWarnings(initialFilters?.warnings || '');
    setFUserId(initialFilters?.userId || '');
    setFSearch(initialFilters?.q || '');
  }, [
    initialFilters?.stage,
    initialFilters?.status,
    initialFilters?.parser,
    initialFilters?.warnings,
    initialFilters?.userId,
    initialFilters?.q,
  ]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (yearParam) params.set('year', yearParam);
    if (fStage) params.set('stage', fStage);
    if (fStatus) params.set('status', fStatus);
    if (fParser) params.set('parser', fParser);
    if (fWarnings) params.set('warnings', fWarnings);
    if (fUserId) params.set('userId', fUserId);
    if (fSearch.trim()) params.set('q', fSearch.trim());
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [yearParam, fStage, fStatus, fParser, fWarnings, fUserId, fSearch]);

  const userOptions = useMemo(() => {
    const map = new Map<number, string>();
    for (const u of users) map.set(u.id, `${u.name} (${u.email})`);
    for (const l of logs) {
      if (!map.has(l.user_id)) {
        map.set(l.user_id, l.user_email || `User #${l.user_id}`);
      }
    }
    return [
      { value: '', label: 'All users' },
      ...[...map.entries()].map(([id, label]) => ({ value: String(id), label })),
    ];
  }, [users, logs]);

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
      if (fUserId && String(entry.user_id) !== fUserId) return false;
      if (q) {
        const haystack = [
          `#${entry.id}`,
          String(entry.id),
          entry.parse_log_id ? `#${entry.parse_log_id}` : '',
          entry.benchmark_run_id ? `benchmark #${entry.benchmark_run_id}` : '',
          entry.user_email ?? '',
          entry.user_name ?? '',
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
  }, [logs, fStage, fStatus, fParser, fWarnings, fUserId, fSearch]);

  const isFiltered = Boolean(
    fStage || fStatus || fParser || fWarnings || fUserId || fSearch.trim()
  );

  function clearFilters() {
    setFStage('');
    setFStatus('');
    setFParser('');
    setFWarnings('');
    setFUserId('');
    setFSearch('');
  }

  async function confirmDelete() {
    if (!deletingLog || deletingPending) return;
    setDeletingPending(true);
    const res = await deleteImportLogAction(deletingLog.id);
    setDeletingPending(false);
    if (!res.success) {
      toast(res.error);
      return;
    }
    setDeletingLog(null);
    toast('Import log deleted');
    startTransition(() => router.refresh());
  }

  return (
    <section>
      <PageHeader
        title="Import logs"
        subtitle="System-wide parser traces, AI extractions, warnings, and import commits across all accounts."
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              icon={<TrashIcon className="size-4" aria-hidden="true" />}
              label="Prune logs"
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
              label="Add log"
              onClick={() => {
                setEditingLog(null);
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
              label="Account"
              options={userOptions}
              value={fUserId}
              onChange={(v) => setFUserId(v ?? '')}
              width="100%"
            />
          </div>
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
          <div className={isFiltered ? 'lg:col-span-1' : 'lg:col-span-2'}>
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
              placeholder="Filename, user, #ID…"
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
                    ? 'Add a manual log or upload a paystub/spreadsheet to record pipeline traces.'
                    : 'Try broadening your account, stage, parser, or search filters.'
                }
                actions={
                  isFiltered ? (
                    <Button variant="secondary" label="Clear filters" onClick={clearFilters} />
                  ) : (
                    <Button
                      variant="primary"
                      label="Add log"
                      onClick={() => {
                        setEditingLog(null);
                        setFormOpen(true);
                      }}
                    />
                  )
                }
              />
            </div>
          ) : (
            <>
              <div
                tabIndex={0}
                role="region"
                aria-label="Import pipeline logs"
                className="hidden md:block overflow-x-auto payday-scroll"
              >
                <table className="payday-table">
                  <caption className="sr-only">Import pipeline logs</caption>
                  <thead>
                    <tr>
                      <th scope="col">Run</th>
                      <th scope="col">Owner</th>
                      <th scope="col">Document</th>
                      <th scope="col">Pipeline</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="text-right">Rows</th>
                      <th scope="col" className="text-right">Duration</th>
                      <th scope="col">Recorded</th>
                      <th scope="col" className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.map((entry) => {
                      const detailHref = withYearQuery(`/system/import-logs/${entry.id}`, yearParam);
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
                                href={withYearQuery(`/system/batch-logs/${entry.benchmark_run_id}`, yearParam)}
                                className="num text-[12px] text-[var(--color-text-accent)] hover:underline block mt-0.5"
                              >
                                Batch #{entry.benchmark_run_id}
                              </Link>
                            ) : null}
                          </td>
                          <td className="align-top max-w-[180px]">
                            <div className="text-sm font-medium truncate">
                              {entry.user_name ?? `User #${entry.user_id}`}
                            </div>
                            <div className="text-[12px] text-[var(--color-text-secondary)] truncate">
                              {entry.user_email ?? `ID ${entry.user_id}`}
                            </div>
                          </td>
                          <td className="align-top max-w-[240px]">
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
                          <td className="align-top text-right whitespace-nowrap">
                            <HStack gap={1.5} hAlign="end">
                              <Button
                                variant="secondary"
                                size="sm"
                                label="Inspect"
                                aria-label={`Inspect import log #${entry.id}`}
                                href={detailHref}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                label="Edit"
                                aria-label={`Edit import log #${entry.id}`}
                                onClick={() => {
                                  setEditingLog(entry);
                                  setFormOpen(true);
                                }}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                label="Delete"
                                aria-label={`Delete import log #${entry.id}`}
                                onClick={() => setDeletingLog(entry)}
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
                {filteredLogs.map((entry) => {
                  const detailHref = withYearQuery(`/system/import-logs/${entry.id}`, yearParam);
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
                              {entry.user_email ?? `User #${entry.user_id}`} ·{' '}
                              {STAGE_LABELS[entry.stage]}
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

                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          label="Inspect"
                          aria-label={`Inspect import log #${entry.id}`}
                          href={detailHref}
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          label="Edit"
                          aria-label={`Edit import log #${entry.id}`}
                          onClick={() => {
                            setEditingLog(entry);
                            setFormOpen(true);
                          }}
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          label="Delete"
                          aria-label={`Delete import log #${entry.id}`}
                          onClick={() => setDeletingLog(entry)}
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

      <ImportLogFormDialog
        isOpen={formOpen}
        editingLog={editingLog}
        users={users}
        onOpenChange={setFormOpen}
        onSaved={() => startTransition(() => router.refresh())}
      />

      <PruneImportLogsDialog
        isOpen={pruneOpen}
        users={users}
        onOpenChange={setPruneOpen}
        onPruned={() => startTransition(() => router.refresh())}
      />

      <AlertDialog
        isOpen={deletingLog !== null}
        onOpenChange={(open) => {
          if (!open && !deletingPending) setDeletingLog(null);
        }}
        title={`Delete import log #${deletingLog?.id ?? ''}?`}
        description={`${
          deletingLog?.filename || deletingLog?.user_email
            ? `${deletingLog.filename || deletingLog.user_email} — `
            : ''
        }This permanently deletes the selected import pipeline log entry.`}
        cancelLabel="Cancel"
        actionLabel={deletingPending ? 'Deleting…' : 'Delete log'}
        actionVariant="destructive"
        isActionLoading={deletingPending}
        onAction={() => void confirmDelete()}
      />
    </section>
  );
}
