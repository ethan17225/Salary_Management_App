'use client';

// Client boundary keeps /paycheques/logs/[id] to a single Flight chunk and avoids the
// Next.js 15.5.29 multi-chunk resolved_model synchronous-ping transition deadlock.
import { useState, useTransition } from 'react';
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
import { cn, plural } from '@/lib/utils';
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
  ImportLogStep,
  ImportPipelineLogDetail,
} from '../types/import-log-types';
import { CopyJsonButton } from './copy-json-button';
import { ImportLogFormDialog } from './import-log-dialogs';

const STEP_BAR_COLORS = [
  'bg-[var(--color-accent)]',
  'bg-[var(--color-background-inverted)]',
  'bg-[var(--warn)]',
  'bg-[var(--up)]',
  'bg-[var(--color-text-secondary)]',
] as const;

const DEFAULT_OPEN_STEPS = new Set([
  'vision_extract',
  'llm_extract',
  'reconcile_withholdings',
  'import_commit',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string | null {
  if (typeof value === 'string') return value.trim() || null;
  if (typeof value === 'number') return String(value);
  return null;
}

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function logBadgeVariant(entry: Pick<ImportPipelineLogDetail, 'status' | 'warning_count'>) {
  if (entry.status === 'error') return { variant: 'error' as const, label: 'Error' };
  if (entry.warning_count > 0) {
    return {
      variant: 'warning' as const,
      label: `${entry.warning_count} warning${entry.warning_count === 1 ? '' : 's'}`,
    };
  }
  return { variant: 'success' as const, label: 'OK' };
}

function StepBody({ step }: { step: ImportLogStep }) {
  const out = step.output;

  if ((step.step === 'pdf_extract' || step.step === 'ocr_text') && typeof out.text_preview === 'string') {
    const hasCid = Boolean(out.has_cid_garbage);
    const score = asNumber(out.score);
    const tablesCount = asNumber(out.tables_count);
    const cleanLen = asNumber(out.clean_text_len);
    const rawLen = asNumber(out.raw_text_len);
    const textLen = asNumber(out.text_len);

    return (
      <div className="grid gap-3">
        <HStack gap={1.5} wrap="wrap">
          {hasCid ? <Badge variant="warning" label="CID font corruption detected" /> : null}
          {rawLen !== null ? <Badge label={`Raw: ${rawLen} chars`} /> : null}
          {cleanLen !== null ? <Badge label={`Clean: ${cleanLen} chars`} /> : null}
          {textLen !== null ? <Badge label={`Extracted: ${textLen} chars`} /> : null}
          {tablesCount !== null ? <Badge label={`Tables: ${tablesCount}`} /> : null}
          {score !== null ? <Badge label={`Confidence: ${Math.round(score * 100)}%`} /> : null}
        </HStack>

        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <Text type="supporting" color="secondary" weight="medium">
              Extracted text preview
            </Text>
            <CopyJsonButton value={out.text_preview} label="Copy text" />
          </div>
          <pre className="m-0 rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] p-3.5 text-[13px] font-mono text-[var(--color-text-primary)] overflow-x-auto max-h-[320px] whitespace-pre-wrap break-words">
            {out.text_preview || '(empty)'}
          </pre>
        </div>

        {Array.isArray(out.tables_preview) && out.tables_preview.length > 0 ? (
          <details className="rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] p-3">
            <summary className="cursor-pointer text-[13px] font-medium">
              Tables preview ({out.tables_preview.length})
            </summary>
            <pre className="m-0 mt-2 text-[13px] font-mono overflow-x-auto max-h-[260px]">
              {JSON.stringify(out.tables_preview, null, 2)}
            </pre>
          </details>
        ) : null}
      </div>
    );
  }

  if (step.step === 'reconcile_withholdings' && isRecord(out.before) && isRecord(out.after)) {
    const whCount = asNumber(out.withholdings_count) ?? 0;
    return (
      <div className="grid gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] p-3">
            <p className="text-[13px] text-[var(--color-text-secondary)] font-medium">
              Before reconciliation
            </p>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-[12px] text-[var(--color-text-secondary)]">Tax</dt>
                <dd className="num font-medium">{asString(out.before.tax) ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--color-text-secondary)]">Deductions</dt>
                <dd className="num font-medium">{asString(out.before.deductions) ?? '—'}</dd>
              </div>
            </dl>
          </div>
          <div className="rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] p-3">
            <p className="text-[13px] text-[var(--color-text-secondary)] font-medium">
              After reconciliation
            </p>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-[12px] text-[var(--color-text-secondary)]">Tax</dt>
                <dd className="num font-medium">{asString(out.after.tax) ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--color-text-secondary)]">Deductions</dt>
                <dd className="num font-medium">{asString(out.after.deductions) ?? '—'}</dd>
              </div>
            </dl>
          </div>
        </div>
        <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
          Itemized withholdings received from model:{' '}
          <strong className="font-semibold text-[var(--color-text-primary)]">{whCount}</strong>
        </Text>
      </div>
    );
  }

  if (step.step === 'prepare_images') {
    const pageCount = asNumber(out.page_count);
    const sizes = Array.isArray(out.sizes) ? out.sizes : [];
    if (pageCount !== null) {
      return (
        <HStack gap={1.5} wrap="wrap">
          <Badge label={plural(pageCount, 'page')} />
          {sizes.map((dims, idx) =>
            Array.isArray(dims) && dims.length >= 2 ? (
              <Badge key={idx} label={`Page ${idx + 1}: ${String(dims[0])} × ${String(dims[1])} px`} />
            ) : null
          )}
        </HStack>
      );
    }
  }

  if (step.step === 'import_commit' && isRecord(out.submitted_rows)) {
    const submittedRows = Array.isArray(out.submitted_rows.rows)
      ? out.submitted_rows.rows.filter(isRecord)
      : [];
    return (
      <div className="grid gap-3">
        <HStack gap={1.5} wrap="wrap">
          <Badge label={`Mode: ${asString(out.input_mode) ?? 'rows'}`} />
          <Badge label={`Auto-create sources: ${out.auto_create_sources ? 'Yes' : 'No'}`} />
        </HStack>

        {submittedRows.length > 0 ? (
          <div className="overflow-x-auto payday-scroll rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-muted)]">
            <table className="payday-table text-[13px]">
              <thead>
                <tr>
                  <th className="p-2.5">Source</th>
                  <th className="p-2.5">Pay date</th>
                  <th className="p-2.5 text-right">Take-home</th>
                  <th className="p-2.5 text-right">Gross</th>
                  <th className="p-2.5 text-right">Tax</th>
                  <th className="p-2.5 text-right">Deductions</th>
                  <th className="p-2.5">Note</th>
                </tr>
              </thead>
              <tbody>
                {submittedRows.map((row, idx) => (
                  <tr key={idx}>
                    <td className="p-2.5 font-medium">{asString(row.source_name) ?? '—'}</td>
                    <td className="p-2.5 num">{asString(row.paid_on) ?? '—'}</td>
                    <td className="p-2.5 num text-right">{asString(row.amount) ?? '—'}</td>
                    <td className="p-2.5 num text-right">{asString(row.gross) ?? '—'}</td>
                    <td className="p-2.5 num text-right">{asString(row.tax) ?? '—'}</td>
                    <td className="p-2.5 num text-right">{asString(row.deductions) ?? '—'}</td>
                    <td className="p-2.5 text-[var(--color-text-secondary)] max-w-[200px] truncate">
                      {asString(row.note) ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="min-w-0 grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <Text type="supporting" color="secondary" weight="medium">
          Step output
        </Text>
        <CopyJsonButton value={out} label="Copy JSON" />
      </div>
      <pre className="m-0 rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] p-3.5 text-[13px] font-mono overflow-x-auto max-h-[420px]">
        {JSON.stringify(out, null, 2)}
      </pre>
    </div>
  );
}

function ReturnedOutputCard({ log }: { log: ImportPipelineLogDetail }) {
  const resp = log.response;
  const parseRows =
    log.stage === 'parse' && resp && Array.isArray(resp.rows) ? resp.rows.filter(isRecord) : [];
  const unmappedColumns =
    resp && Array.isArray(resp.unmapped_columns)
      ? resp.unmapped_columns.map((c) => String(c))
      : [];

  return (
    <Card padding={5}>
      <div className="grid gap-4">
        <div className="flex items-center justify-between gap-2">
          <Heading level={3} weight="semibold">
            Returned output
          </Heading>
          {resp ? <CopyJsonButton value={resp} label="Copy response" /> : null}
        </div>

        {!resp ? (
          <Text as="p" type="supporting" color="secondary">
            No response payload saved (run ended with an error).
          </Text>
        ) : log.stage === 'parse' && parseRows.length > 0 ? (
          <div className="grid gap-3">
            {parseRows.map((row, idx) => {
              const rowWarnings = Array.isArray(row.warnings)
                ? row.warnings.map((w) => String(w))
                : [];
              const conf = asNumber(row.confidence);
              return (
                <div
                  key={idx}
                  className="rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] p-3.5 grid gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <p className="font-semibold">{asString(row.source_name) ?? 'Missing source'}</p>
                      <p className="text-[13px] text-[var(--color-text-secondary)] mt-0.5">
                        <span className="num">{asString(row.paid_on) ?? 'No pay date'}</span>
                        {asString(row.document_type) ? ` · ${asString(row.document_type)}` : ''}
                        {conf !== null ? (
                          <span className="num"> · {Math.round(conf * 100)}% confidence</span>
                        ) : null}
                      </p>
                    </div>
                    <p className="num text-[17px] font-semibold">
                      ${asString(row.amount) ?? '—'}
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[var(--color-border)] text-[13px]">
                    <div>
                      <dt className="text-[var(--color-text-secondary)]">Gross</dt>
                      <dd className="num font-medium">{asString(row.gross) ?? '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--color-text-secondary)]">Tax</dt>
                      <dd className="num font-medium">{asString(row.tax) ?? '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--color-text-secondary)]">Deductions</dt>
                      <dd className="num font-medium">{asString(row.deductions) ?? '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--color-text-secondary)]">Hours</dt>
                      <dd className="num font-medium">{asString(row.hours) ?? '—'}</dd>
                    </div>
                  </dl>

                  {rowWarnings.length > 0 ? (
                    <Banner status="warning" title={rowWarnings.join(' · ')} />
                  ) : null}
                </div>
              );
            })}

            {unmappedColumns.length > 0 ? (
              <Text as="p" type="supporting" color="secondary">
                Ignored columns:{' '}
                <strong className="font-medium text-[var(--color-text-primary)]">
                  {unmappedColumns.join(', ')}
                </strong>
              </Text>
            ) : null}
          </div>
        ) : log.stage === 'import' ? (
          <div className="grid gap-3">
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] p-3">
                <dt className="text-[12px] text-[var(--color-text-secondary)]">Imported</dt>
                <dd className="num text-[20px] font-semibold text-[var(--up)]">
                  {asNumber(resp.imported_count) ?? 0}
                </dd>
              </div>
              <div className="rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] p-3">
                <dt className="text-[12px] text-[var(--color-text-secondary)]">
                  Skipped duplicates
                </dt>
                <dd className="num text-[20px] font-semibold">
                  {asNumber(resp.skipped_duplicates) ?? 0}
                </dd>
              </div>
              <div className="rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] p-3">
                <dt className="text-[12px] text-[var(--color-text-secondary)]">Created sources</dt>
                <dd className="num text-[20px] font-semibold">
                  {asNumber(resp.created_sources) ?? 0}
                </dd>
              </div>
              <div className="rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] p-3">
                <dt className="text-[12px] text-[var(--color-text-secondary)]">Errors</dt>
                <dd className="num text-[20px] font-semibold text-[var(--down)]">
                  {asNumber(resp.error_count) ?? 0}
                </dd>
              </div>
            </dl>
            {Array.isArray(resp.errors) && resp.errors.length > 0 ? (
              <Banner
                status="error"
                title={resp.errors
                  .map((err, idx) =>
                    isRecord(err)
                      ? `Row ${asString(err.row) ?? idx + 1}: ${asString(err.error) ?? 'Failed'}`
                      : String(err)
                  )
                  .join(' · ')}
              />
            ) : null}
          </div>
        ) : null}

        {resp ? (
          <details className="rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] p-3">
            <summary className="cursor-pointer text-[13px] font-medium">Raw response JSON</summary>
            <pre className="m-0 mt-2.5 text-[13px] font-mono overflow-x-auto max-h-[300px]">
              {JSON.stringify(resp, null, 2)}
            </pre>
          </details>
        ) : null}
      </div>
    </Card>
  );
}

export function ImportLogDetailView({
  log,
  yearParam,
  backHref = '/system/import-logs',
  backLabel = 'Import logs',
}: {
  log: ImportPipelineLogDetail;
  yearParam?: string;
  backHref?: string;
  backLabel?: string;
}) {
  const router = useRouter();
  const { toast } = useDialogs();
  const [, startTransition] = useTransition();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const listHref = withYearQuery(backHref, yearParam);
  const badge = logBadgeVariant(log);
  const title =
    log.filename ?? (log.stage === 'import' ? 'Paycheque import commit' : 'Uploaded file');

  const timedSteps = log.steps.filter(
    (s): s is ImportLogStep & { duration_ms: number } =>
      s.duration_ms !== null && s.duration_ms > 0
  );
  const totalStepMs = timedSteps.reduce((acc, s) => acc + s.duration_ms, 0);

  async function handleDelete() {
    if (deleting) return;
    setDeleting(true);
    const res = await deleteImportLogAction(log.id);
    setDeleting(false);
    if (!res.success) {
      toast(res.error);
      return;
    }
    toast('Import log deleted');
    setDeleteOpen(false);
    router.push(listHref);
    router.refresh();
  }

  return (
    <section>
      <PageHeader
        title={title}
        backLink={{ href: listHref, label: backLabel }}
        leading={
          <HStack gap={1.5} wrap="wrap">
            <Badge label={`Run #${log.id}`} />
            <Badge label={STAGE_LABELS[log.stage]} />
            <Badge variant={badge.variant} label={badge.label} />
            {log.ocr_runtime ? <Badge label={log.ocr_runtime} /> : null}
            {log.vision_model ? <Badge label={log.vision_model} /> : null}
          </HStack>
        }
        subtitle={
          <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="num">{formatUtcTimestamp(log.created_at)}</span>
            <span>{log.user_email ?? `User #${log.user_id}`}</span>
            {log.parser_used ? <span>Parser: {PARSER_LABELS[log.parser_used]}</span> : null}
            {log.parse_log_id ? (
              <Link
                href={withYearQuery(`/system/import-logs/${log.parse_log_id}`, yearParam)}
                className="text-[var(--color-text-accent)] font-medium hover:underline"
              >
                Originating parse log #{log.parse_log_id}
              </Link>
            ) : null}
            {log.benchmark_run_id ? (
              <Link
                href={withYearQuery(`/system/batch-logs/${log.benchmark_run_id}`, yearParam)}
                className="text-[var(--color-text-accent)] font-medium hover:underline"
              >
                From batch #{log.benchmark_run_id}
              </Link>
            ) : null}
            {log.linked_import_ids.map((impId) => (
              <Link
                key={impId}
                href={withYearQuery(`/system/import-logs/${impId}`, yearParam)}
                className="text-[var(--color-text-accent)] font-medium hover:underline"
              >
                Committed in import #{impId}
              </Link>
            ))}
          </span>
        }
        actions={
          <>
            <CopyJsonButton value={log} label="Copy full JSON" />
            <Button
              type="button"
              variant="secondary"
              label="Edit log"
              onClick={() => setEditOpen(true)}
            />
            <Button
              type="button"
              variant="destructive"
              label="Delete log"
              onClick={() => setDeleteOpen(true)}
            />
          </>
        }
      />

      <Card padding={0}>
        <dl className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-border)]">
          <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
            <dt className="text-[13px] text-[var(--color-text-secondary)]">Total duration</dt>
            <dd className="num text-[22px] font-semibold mt-1">{formatDuration(log.duration_ms)}</dd>
          </div>
          <div className="p-4">
            <dt className="text-[13px] text-[var(--color-text-secondary)]">Rows</dt>
            <dd className="num text-[22px] font-semibold mt-1">{log.row_count}</dd>
          </div>
          <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
            <dt className="text-[13px] text-[var(--color-text-secondary)]">Warnings</dt>
            <dd className="num text-[22px] font-semibold mt-1">{log.warning_count}</dd>
          </div>
          <div className="p-4">
            <dt className="text-[13px] text-[var(--color-text-secondary)]">
              {log.file_size_bytes !== null ? 'File size' : 'Steps'}
            </dt>
            <dd className="num text-[22px] font-semibold mt-1">
              {log.file_size_bytes !== null ? formatBytes(log.file_size_bytes) : log.steps.length}
            </dd>
          </div>
        </dl>
      </Card>

      {log.error_message ? (
        <div className="mt-4">
          <Banner status="error" title="Pipeline error" description={log.error_message} />
        </div>
      ) : null}

      {timedSteps.length > 0 && totalStepMs > 0 ? (
        <div className="mt-4">
          <Card padding={5}>
            <div className="grid gap-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <Heading level={3} weight="semibold">
                  Step timing breakdown
                </Heading>
                <Text type="supporting" color="secondary" hasTabularNumbers>
                  Sum of timed steps: {formatDuration(totalStepMs)}
                </Text>
              </div>
              <div
                className="h-2.5 w-full rounded-full overflow-hidden flex bg-[var(--color-background-muted)]"
                aria-label="Proportional step timings"
              >
                {timedSteps.map((step, idx) => {
                  const pct = Math.max(2, (step.duration_ms / totalStepMs) * 100);
                  return (
                    <div
                      key={`${step.step}-${idx}`}
                      style={{ width: `${pct}%` }}
                      className={cn('h-full', STEP_BAR_COLORS[idx % STEP_BAR_COLORS.length])}
                      title={`${STEP_LABELS[step.step] ?? step.step}: ${formatDuration(step.duration_ms)}`}
                    />
                  );
                })}
              </div>
              <ul className="list-none m-0 p-0 flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
                {timedSteps.map((step, idx) => {
                  const pct = Math.round((step.duration_ms / totalStepMs) * 100);
                  return (
                    <li key={`${step.step}-${idx}`} className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'size-2.5 rounded-full shrink-0',
                          STEP_BAR_COLORS[idx % STEP_BAR_COLORS.length]
                        )}
                      />
                      <span className="font-medium">{STEP_LABELS[step.step] ?? step.step}</span>
                      <span className="num text-[var(--color-text-secondary)]">
                        {formatDuration(step.duration_ms)} ({pct}%)
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Card>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start mt-4">
        <div className="lg:col-span-7">
          <Card padding={0}>
            <div className="px-5 py-4 border-b border-[var(--color-border)] flex items-center justify-between gap-2">
              <Heading level={3} weight="semibold">
                Pipeline steps
              </Heading>
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {plural(log.steps.length, 'step')}
              </Text>
            </div>

            {log.steps.length === 0 ? (
              <div className="p-5">
                <Text as="p" type="supporting" color="secondary">
                  No intermediate steps were recorded before this run ended.
                </Text>
              </div>
            ) : (
              <div className="divide-y divide-[var(--color-border)]">
                {log.steps.map((step, idx) => {
                  const defaultOpen =
                    step.status === 'error' ||
                    DEFAULT_OPEN_STEPS.has(step.step) ||
                    log.steps.length <= 2;
                  const stepVariant =
                    step.status === 'error'
                      ? 'error'
                      : step.status === 'skipped'
                        ? 'warning'
                        : 'success';

                  return (
                    <details key={`${step.step}-${idx}`} open={defaultOpen} className="group">
                      <summary className="list-none cursor-pointer px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[var(--color-background-muted)]/60 transition-colors duration-150">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="num size-6 rounded-full bg-[var(--color-background-muted)] text-[13px] font-medium grid place-items-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <span className="font-medium block truncate">
                              {STEP_LABELS[step.step] ?? step.step}
                            </span>
                            <span className="num text-[12px] text-[var(--color-text-secondary)]">
                              {step.step}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          {step.duration_ms !== null ? (
                            <span className="num text-[13px] text-[var(--color-text-secondary)]">
                              {formatDuration(step.duration_ms)}
                            </span>
                          ) : null}
                          <Badge variant={stepVariant} label={step.status} />
                        </div>
                      </summary>
                      <div className="px-5 pb-4 pt-1">
                        <StepBody step={step} />
                      </div>
                    </details>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-5 grid gap-5 lg:sticky lg:top-6 min-w-0">
          <ReturnedOutputCard log={log} />

          <Card padding={5}>
            <Heading level={3} weight="semibold" className="mb-3">
              Run details
            </Heading>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-[12px] text-[var(--color-text-secondary)]">Recorded</dt>
                <dd className="num mt-0.5">{formatUtcTimestamp(log.created_at)}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--color-text-secondary)]">Stage</dt>
                <dd className="mt-0.5">{STAGE_LABELS[log.stage]}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--color-text-secondary)]">Parser</dt>
                <dd className="mt-0.5">
                  {log.parser_used ? PARSER_LABELS[log.parser_used] : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--color-text-secondary)]">
                  CPU LLM fallback
                </dt>
                <dd className="mt-0.5">{log.used_llm_fallback ? 'Used' : 'Not used'}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--color-text-secondary)]">OCR runtime</dt>
                <dd className="mt-0.5">{log.ocr_runtime ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--color-text-secondary)]">Vision model</dt>
                <dd className="num mt-0.5 break-words">{log.vision_model ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--color-text-secondary)]">MIME type</dt>
                <dd className="num mt-0.5 break-all">{log.detected_mime ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--color-text-secondary)]">File size</dt>
                <dd className="num mt-0.5">{formatBytes(log.file_size_bytes)}</dd>
              </div>
              <div className="sm:col-span-2 min-w-0">
                <dt className="text-[12px] text-[var(--color-text-secondary)]">File SHA-256</dt>
                <dd className="num text-[13px] mt-0.5 break-all">{log.file_sha256 ?? '—'}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>

      <ImportLogFormDialog
        isOpen={editOpen}
        editingLog={log}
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
            title={`Delete import log #${log.id}?`}
            subtitle={log.filename || log.user_email || undefined}
            onOpenChange={(open) => {
              if (!open && !deleting) setDeleteOpen(false);
            }}
          />
          <Text as="p" color="secondary">
            This permanently deletes this import pipeline log entry.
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
              label={deleting ? 'Deleting…' : 'Delete log'}
              isLoading={deleting}
              onClick={() => void handleDelete()}
            />
          </HStack>
        </div>
      </Dialog>
    </section>
  );
}
