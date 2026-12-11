import type { ImportLogParser } from '@/features/paycheques';
import type { BenchmarkRunStatus, BenchmarkRunSummary } from '../types/benchmark-types';

export const PARSER_LABELS: Record<ImportLogParser, string> = {
  vision: 'Vision AI',
  pdf_text: 'PDF text',
  ocr: 'OCR scan',
  tabular: 'Spreadsheet',
};

export const FIELD_LABELS: Record<string, string> = {
  document_type: 'Type',
  source_name: 'Source',
  paid_on: 'Pay date',
  amount: 'Take-home',
  gross: 'Gross',
  tax: 'Tax',
  deductions: 'Deductions',
  hours: 'Hours',
};

export const FIELD_ORDER = Object.keys(FIELD_LABELS);

const STATUS_BADGES: Record<BenchmarkRunStatus, { label: string; className: string }> = {
  running: {
    label: 'Running',
    className: 'bg-[var(--surface-2)] text-[var(--text-primary)] border border-[var(--border)]',
  },
  ok: {
    label: 'Finished',
    className:
      'bg-[var(--success-soft)] text-[var(--success)] border border-[color-mix(in_srgb,var(--success)_28%,transparent)]',
  },
  error: {
    label: 'Failed',
    className:
      'bg-[var(--destructive-soft)] text-[var(--destructive)] border border-[color-mix(in_srgb,var(--destructive)_28%,transparent)]',
  },
};

export function getRunStatusBadge(status: BenchmarkRunStatus) {
  return STATUS_BADGES[status];
}

export function formatScore(run: Pick<BenchmarkRunSummary, 'field_correct' | 'field_total'>) {
  if (run.field_total === 0) return '—';
  return `${Math.round((run.field_correct / run.field_total) * 1000) / 10}%`;
}

export function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return 'empty';
  return String(value);
}

export function shortHash(sha: string | null): string | null {
  return sha ? sha.slice(0, 8) : null;
}
