'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowUpTrayIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { Selector } from '@astryxdesign/core/Selector';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { useDialogs } from '@/components/ui/dialog-provider';
import { SessionErrorBanner } from '@/components/ui/session-error-banner';
import { Skeleton } from '@/components/ui/skeleton';
import { SESSION_EXPIRED_MESSAGE } from '@/lib/auth-redirect';
import type { Source } from '@/types/payday';
import { importPaychequesAction } from '../actions/import-paycheques';
import { reconcileEditedImportRow } from '../lib/import-row-reconcile';
import {
  buildRowsFromSheetOverride,
  colLetter,
  initialSheetOverride,
  MAPPING_FIELDS,
  type SheetColumnField,
  type SheetOverride,
} from '../lib/sheet-mapper';
import {
  importRowSchema,
  type ParsedRow,
  type ParsedSheetPreview,
  type ParseResponse,
} from '../schemas/import-schema';

type Row = ParsedRow & { _id: number };
type Status = { tone: 'down' | 'warn' | 'up'; text: string };
type ParsingFile = { name: string; size: number; kind: 'table' | 'pdf' | 'image' };

const ACCEPT = '.csv,.tsv,.xlsx,.xlsm,.ods,.pdf,.png,.jpg,.jpeg,.webp';
const MONEY_FIELDS = [
  ['amount', 'Take-home'],
  ['gross', 'Gross'],
  ['tax', 'Tax'],
  ['deductions', 'Deductions'],
] as const;
const READ_AS: Record<ParseResponse['parser_used'], string> = {
  tabular: 'spreadsheet',
  pdf_text: 'PDF text',
  vision: 'local vision AI',
  ocr: 'scan (OCR)',
};
const TONE_CLASS = {
  down: 'text-[var(--down)]',
  warn: 'text-[var(--color-text-primary)]',
  up: 'text-[var(--up)]',
} as const;
const DOT_CLASS = {
  down: 'bg-[var(--down)]',
  warn: 'bg-[var(--warn)]',
  up: 'bg-[var(--up)]',
} as const;
const SAMPLE_CSV_HREF =
  'data:text/csv;charset=utf-8,' +
  encodeURIComponent(
    'date,source,amount,gross,tax,deductions,hours,note\n' +
      '2026-11-01,Example Employer,1500.00,2000.00,350.00,150.00,80,Biweekly pay\n'
  );

const CORE_MAPPING_FIELDS: ReadonlyArray<{ key: SheetColumnField; label: string }> = [
  { key: 'amount', label: 'Take-home' },
  { key: 'source_name', label: 'Source' },
  { key: 'paid_on', label: 'Full date' },
  { key: 'month', label: 'Month' },
  { key: 'day', label: 'Day / date' },
  { key: 'year', label: 'Year' },
];

const OPTIONAL_MAPPING_FIELDS: ReadonlyArray<{ key: SheetColumnField; label: string }> = [
  { key: 'gross', label: 'Gross' },
  { key: 'tax', label: 'Tax' },
  { key: 'deductions', label: 'Deductions' },
  { key: 'hours', label: 'Hours' },
  { key: 'note', label: 'Note / type' },
];

const CONTROL_CLASS =
  'h-[36px] px-2.5 rounded-[8px] border border-[var(--color-border-emphasized)] bg-[var(--color-background-surface)] text-[13px] text-[var(--color-text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]';

let nextRowId = 0;

function fileKind(name: string): ParsingFile['kind'] {
  const lower = name.toLowerCase();
  if (lower.endsWith('.pdf')) return 'pdf';
  if (/\.(png|jpe?g|webp)$/.test(lower)) return 'image';
  return 'table';
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function parseStageLabel(kind: ParsingFile['kind'], elapsedSec: number): string {
  if (kind === 'table') return 'Reading spreadsheet rows…';
  if (kind === 'pdf') {
    if (elapsedSec < 1) return 'Reading PDF text and tables…';
    if (elapsedSec < 4) return 'Checking layout and scanned pages…';
    return 'Matching fields with local AI…';
  }
  if (elapsedSec < 1) return 'Uploading image…';
  if (elapsedSec < 4) return 'Scanning paystub text with local OCR…';
  return 'Matching fields with local AI…';
}

function rowStatus(row: Row): Status {
  const check = importRowSchema.safeParse(row);
  if (!check.success) return { tone: 'down', text: check.error.issues[0].message };
  if (row.warnings.length > 0) return { tone: 'warn', text: row.warnings[0] };
  if (row.confidence < 0.85) return { tone: 'warn', text: 'Check against your paystub' };
  return { tone: 'up', text: 'Ready' };
}

export function ImportDialog({ sources }: { sources: Source[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const { toast, userRole } = useDialogs();

  const [meta, setMeta] = useState<Omit<ParseResponse, 'rows'> | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [activeSheet, setActiveSheet] = useState<string>('__all__');
  const [showMapper, setShowMapper] = useState(false);
  const [mapperSheet, setMapperSheet] = useState<string>('');
  const [optionalFieldsOpen, setOptionalFieldsOpen] = useState<boolean | null>(null);
  const [sheetOverrides, setSheetOverrides] = useState<Record<string, SheetOverride>>({});
  const [autoCreate, setAutoCreate] = useState(true);
  const [dragOver, setDragOver] = useState(false);
  const [err, setErr] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);
  const [pending, setPending] = useState<'' | 'parse' | 'import'>('');
  const [parsingFile, setParsingFile] = useState<ParsingFile | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const tableScrollRef = useRef<HTMLDivElement>(null);
  const [tableScroll, setTableScroll] = useState({ canLeft: false, canRight: false });

  const statuses = rows.map(rowStatus);
  const blocked = statuses.filter((s) => s.tone === 'down').length;
  const missingSource = rows.some((r) => !r.source_name?.trim());
  const sheets = meta?.sheets ?? [];
  const sheetTabs = sheets.map((s) => ({
    name: s.name,
    count: rows.filter((r) => r.sheet_name === s.name).length,
  }));
  const visibleRowEntries = rows
    .map((row, idx) => ({ row, idx, status: statuses[idx] }))
    .filter(({ row }) => activeSheet === '__all__' || row.sheet_name === activeSheet);
  const activeMapperSheet: ParsedSheetPreview | undefined =
    sheets.find((s) => s.name === mapperSheet) ?? sheets[0];
  const activeOverride: SheetOverride | undefined = activeMapperSheet
    ? sheetOverrides[activeMapperSheet.name]
    : undefined;

  useEffect(() => {
    if (pending !== 'parse') return;
    const started = Date.now();
    setElapsedSec(0);
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - started) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [pending]);

  useEffect(() => {
    const el = tableScrollRef.current;
    if (!el) {
      setTableScroll((prev) =>
        prev.canLeft || prev.canRight ? { canLeft: false, canRight: false } : prev
      );
      return;
    }

    const sync = () => {
      const canLeft = el.scrollLeft > 1;
      const canRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setTableScroll((prev) =>
        prev.canLeft === canLeft && prev.canRight === canRight ? prev : { canLeft, canRight }
      );
    };

    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth + 1) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const bodyEl = bodyScrollRef.current;
      const canScrollVertically =
        el.scrollHeight > el.clientHeight + 1 ||
        Boolean(bodyEl && bodyEl.scrollHeight > bodyEl.clientHeight + 1);
      if (e.shiftKey || !canScrollVertically) {
        el.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    };

    sync();
    el.addEventListener('scroll', sync, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: false });
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);

    return () => {
      el.removeEventListener('scroll', sync);
      el.removeEventListener('wheel', onWheel);
      observer.disconnect();
    };
  }, [meta, visibleRowEntries.length, showMapper]);

  function reset() {
    abortRef.current?.abort();
    abortRef.current = null;
    setPending('');
    setParsingFile(null);
    setElapsedSec(0);
    setMeta(null);
    setRows([]);
    setActiveSheet('__all__');
    setShowMapper(false);
    setMapperSheet('');
    setOptionalFieldsOpen(null);
    setSheetOverrides({});
    setDragOver(false);
    setErr('');
    setSessionExpired(false);
    if (fileRef.current) fileRef.current.value = '';
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setErr('');
    setSessionExpired(false);
    setParsingFile({ name: file.name, size: file.size, kind: fileKind(file.name) });
    setPending('parse');
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await fetch('/api/paycheques/parse', {
        method: 'POST',
        body,
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setSessionExpired(true);
        throw new Error(data.error ?? SESSION_EXPIRED_MESSAGE);
      }
      if (!res.ok) throw new Error(data.error ?? `Couldn't read this file (${res.status}).`);
      const { rows: parsed, ...rest } = data as ParseResponse;
      if (parsed.length === 0 && (!rest.sheets || rest.sheets.length === 0)) {
        throw new Error('No paycheques found in this file.');
      }
      setMeta(rest);
      const initialOverrides: Record<string, SheetOverride> = {};
      for (const sheet of rest.sheets ?? []) {
        initialOverrides[sheet.name] = initialSheetOverride(sheet);
      }
      setSheetOverrides(initialOverrides);
      setActiveSheet('__all__');
      setMapperSheet(rest.sheets?.[0]?.name ?? '');
      setShowMapper(parsed.length === 0 && (rest.sheets?.length ?? 0) > 0);
      setRows(
        parsed.map((r) => ({
          ...r,
          raw_source_name: r.raw_source_name ?? r.source_name ?? null,
          _id: nextRowId++,
        }))
      );
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return;
      setErr(e instanceof Error ? e.message : "Couldn't read this file.");
      if (fileRef.current) fileRef.current.value = '';
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setParsingFile(null);
        setPending('');
      }
    }
  }

  function updateRow(id: number, patch: Partial<ParsedRow>) {
    setRows((prev) => prev.map((r) => (r._id === id ? reconcileEditedImportRow(r, patch) : r)));
  }

  function fillMissingSource(name: string) {
    setRows((prev) =>
      prev.map((r) =>
        (activeSheet === '__all__' || r.sheet_name === activeSheet) && !r.source_name?.trim()
          ? { ...r, source_name: name }
          : r
      )
    );
  }

  function applySheetOverride(sheet: ParsedSheetPreview, nextOverride: SheetOverride) {
    setSheetOverrides((prev) => ({ ...prev, [sheet.name]: nextOverride }));
    const rebuilt = buildRowsFromSheetOverride(sheet, nextOverride).map((r) => ({
      ...r,
      _id: nextRowId++,
    }));
    setRows((prev) => {
      const firstIdx = prev.findIndex((r) => r.sheet_name === sheet.name);
      const remaining = prev.filter((r) => r.sheet_name !== sheet.name);
      if (firstIdx === -1) return [...remaining, ...rebuilt];
      const insertAt = prev.slice(0, firstIdx).filter((r) => r.sheet_name !== sheet.name).length;
      return [...remaining.slice(0, insertAt), ...rebuilt, ...remaining.slice(insertAt)];
    });
  }

  async function handleImport() {
    if (pending) return;
    setErr('');
    setSessionExpired(false);
    setPending('import');
    try {
      const res = await importPaychequesAction({
        rows,
        auto_create_sources: autoCreate,
        parse_log_id: meta?.parse_log_id ?? null,
      });
      if (!res.success) {
        setErr(res.error);
        setSessionExpired(Boolean(res.sessionExpired));
        return;
      }
      const data = res.data!;
      const parts = [
        `Imported ${data.imported_count}`,
        `skipped ${data.skipped_duplicates} duplicate${data.skipped_duplicates === 1 ? '' : 's'}`,
      ];
      if (data.created_sources > 0) {
        parts.push(`created ${data.created_sources} source${data.created_sources === 1 ? '' : 's'}`);
      }
      if (data.imported_count > 0 || data.skipped_duplicates > 0 || data.error_count === 0) {
        toast(parts.join(' · '));
      }
      if (data.error_count === 0) {
        reset();
        setIsOpen(false);
        return;
      }
      const failed = new Map(data.errors.map((e) => [e.row, e.error]));
      const failedRows = rows.flatMap((r, i) => {
        const error = failed.get(i + 1);
        return error ? [{ ...r, warnings: [error] }] : [];
      });
      setRows(failedRows);
      if (
        activeSheet !== '__all__' &&
        failedRows.length > 0 &&
        !failedRows.some((r) => r.sheet_name === activeSheet)
      ) {
        setActiveSheet(failedRows[0].sheet_name ?? '__all__');
      }
      setErr(
        `${data.error_count} row${data.error_count === 1 ? '' : 's'} couldn't be imported. Fix ${
          data.error_count === 1 ? 'it' : 'them'
        } below and import again.`
      );
    } catch (err) {
      setErr(err instanceof Error ? err.message : 'Could not import paycheques');
    } finally {
      setPending('');
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        icon={<ArrowUpTrayIcon className="size-4" aria-hidden="true" />}
        label="Import"
        onClick={() => {
          reset();
          setIsOpen(true);
        }}
      />
      <Dialog
        isOpen={isOpen}
        onOpenChange={(open) => {
          if (!open && pending !== 'import') {
            reset();
            setIsOpen(false);
          }
        }}
        width={meta ? 'min(1120px, calc(100vw - 24px))' : 560}
        maxHeight="88dvh"
        purpose="form"
        padding={5}
      >
        <div className="flex flex-col flex-1 min-h-0 min-w-0 gap-4">
          <DialogHeader
            title="Import paycheques"
            subtitle={
              meta
                ? 'Check each row and fix anything flagged. Rows already saved are skipped.'
                : 'Upload a spreadsheet (CSV, TSV, XLSX), paystub PDF, or photo. Processed locally.'
            }
            onOpenChange={(open) => {
              if (!open && pending !== 'import') {
                reset();
                setIsOpen(false);
              }
            }}
          />

          <div
            ref={bodyScrollRef}
            className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden -mx-1 px-1 py-0.5"
          >
            <VStack gap={4} className="min-w-0 w-full">

          {!meta ? (
            pending === 'parse' && parsingFile ? (
              <VStack
                gap={3}
                padding={4}
                className="rounded-[var(--radius-container,12px)] border border-[var(--color-border)] bg-[var(--color-background-muted)]"
                role="status"
                aria-busy="true"
              >
                <HStack gap={3} hAlign="between" vAlign="center">
                  <Text type="label" weight="semibold" maxLines={1}>
                    {parsingFile.name} ({formatSize(parsingFile.size)})
                  </Text>
                  <Text type="supporting" color="secondary" hasTabularNumbers>
                    {elapsedSec}s
                  </Text>
                </HStack>

                <ProgressBar
                  label={parseStageLabel(parsingFile.kind, elapsedSec)}
                  isIndeterminate
                />

                <Text as="p" type="supporting" color="secondary">
                  {parseStageLabel(parsingFile.kind, elapsedSec)}
                </Text>

                <div className="grid gap-2 pt-1" aria-hidden="true">
                  <div className="grid grid-cols-4 gap-2">
                    <Skeleton className="h-7 w-full" />
                    <Skeleton className="h-7 w-full" />
                    <Skeleton className="h-7 w-full" />
                    <Skeleton className="h-7 w-full" />
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <Skeleton className="h-7 w-full" />
                    <Skeleton className="h-7 w-full" />
                    <Skeleton className="h-7 w-full" />
                    <Skeleton className="h-7 w-full" />
                  </div>
                </div>
              </VStack>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOver(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  void handleFile(e.dataTransfer.files?.[0]);
                }}
                className={`grid gap-2 text-[14px] font-medium rounded-[var(--radius-container,12px)] border border-dashed p-5 transition-colors duration-150 ${
                  dragOver
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]'
                    : 'border-[var(--color-border-emphasized)] bg-[var(--color-background-muted)]'
                }`}
              >
                <label htmlFor="importFileInput" className="text-[var(--color-text-primary)]">
                  Choose a paystub, cheque, or spreadsheet
                </label>
                <input
                  id="importFileInput"
                  ref={fileRef}
                  type="file"
                  accept={ACCEPT}
                  className="py-2 px-2.5 rounded-[var(--radius-element,10px)] border border-[var(--color-border)] bg-[var(--color-background-surface)] text-[14px] cursor-pointer"
                  onChange={(e) => void handleFile(e.target.files?.[0])}
                />
                <Text as="p" type="supporting" color="secondary">
                  Drop a file here or browse (up to 10 MB). Review every parsed row before saving.
                </Text>
                <div>
                  <a
                    href={SAMPLE_CSV_HREF}
                    download="chequemate-template.csv"
                    className="text-[13px] font-medium text-[var(--color-text-accent)] hover:underline"
                  >
                    Download sample CSV template
                  </a>
                </div>
              </div>
            )
          ) : (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="text-[13px] text-[var(--color-text-secondary)]">
                  <span className="font-semibold text-[var(--color-text-primary)]">
                    {meta.filename}
                  </span>{' '}
                  · <span className="num">{rows.length}</span> row{rows.length === 1 ? '' : 's'} ·
                  read as {READ_AS[meta.parser_used]}
                  {meta.used_llm_fallback ? ' with local AI' : ''}
                  {meta.parse_log_id && (userRole === 'DEVELOPER' || userRole === 'ADMIN') ? (
                    <>
                      {' '}
                      ·{' '}
                      <Link
                        href={`/paycheques/logs/${meta.parse_log_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--color-text-accent)] font-medium hover:underline"
                      >
                        Inspect log #{meta.parse_log_id}
                      </Link>
                    </>
                  ) : null}
                  {meta.unmapped_columns.length > 0 ? (
                    <span className="block mt-0.5">
                      Ignored columns: {meta.unmapped_columns.join(', ')}
                    </span>
                  ) : null}
                  {meta.warnings?.length ? (
                    <span className="block mt-0.5 text-[var(--warn)] font-medium">
                      {meta.warnings.join(' · ')}
                    </span>
                  ) : null}
                </div>
                <HStack gap={2} vAlign="end" wrap="wrap">
                  {sheets.length > 0 ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      label={showMapper ? 'Hide column mapping' : 'Map columns & start row'}
                      onClick={() => setShowMapper((prev) => !prev)}
                    />
                  ) : null}
                  {missingSource && sources.length > 0 ? (
                    <div className="min-w-[190px]">
                      <Selector
                        size="sm"
                        width="100%"
                        label="Fill missing source"
                        isLabelHidden
                        placeholder="Fill missing source…"
                        options={sources.map((s) => ({ value: s.name, label: s.name }))}
                        value={undefined}
                        onChange={(val) => {
                          if (val) fillMissingSource(val);
                        }}
                      />
                    </div>
                  ) : null}
                </HStack>
              </div>

              {sheetTabs.length > 1 ? (
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
                  <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Sheets">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeSheet === '__all__'}
                      onClick={() => setActiveSheet('__all__')}
                      className={`h-[34px] px-3 rounded-full text-[13px] font-medium border transition-colors cursor-pointer ${
                        activeSheet === '__all__'
                          ? 'bg-[var(--color-accent)] text-[var(--color-on-accent)] border-[var(--color-accent)]'
                          : 'bg-[var(--color-background-surface)] text-[var(--color-text-primary)] border-[var(--color-border)] hover:bg-[var(--color-background-muted)]'
                      }`}
                    >
                      All (<span className="num">{rows.length}</span>)
                    </button>
                    {sheetTabs.map((tab) => {
                      const selected = activeSheet === tab.name;
                      return (
                        <button
                          key={tab.name}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => {
                            setActiveSheet(tab.name);
                            setMapperSheet(tab.name);
                            setOptionalFieldsOpen(null);
                          }}
                          className={`h-[34px] px-3 rounded-full text-[13px] font-medium border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[var(--color-accent)] text-[var(--color-on-accent)] border-[var(--color-accent)]'
                              : 'bg-[var(--color-background-surface)] text-[var(--color-text-primary)] border-[var(--color-border)] hover:bg-[var(--color-background-muted)]'
                          }`}
                        >
                          {tab.name} (<span className="num">{tab.count}</span>)
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {showMapper && activeMapperSheet && activeOverride ? (
                (() => {
                  const headerRow =
                    activeOverride.headerRowIndex >= 0
                      ? activeMapperSheet.raw_rows[activeOverride.headerRowIndex] ?? []
                      : [];
                  const sampleRow =
                    activeMapperSheet.raw_rows[
                      activeOverride.headerRowIndex >= 0
                        ? activeOverride.headerRowIndex + 1
                        : 0
                    ] ?? [];
                  const colCount = Math.max(
                    headerRow.length,
                    sampleRow.length,
                    ...activeMapperSheet.raw_rows.slice(0, 10).map((r) => r.length)
                  );
                  const columnOptions = Array.from({ length: colCount }, (_, cIdx) => {
                    const hdr = (headerRow[cIdx] ?? '').trim();
                    const sample = (sampleRow[cIdx] ?? '').trim();
                    return {
                      value: String(cIdx),
                      label: hdr ? `Col ${colLetter(cIdx)} · ${hdr}` : `Col ${colLetter(cIdx)}`,
                      description: sample && sample !== hdr ? `e.g. "${sample}"` : undefined,
                    };
                  });
                  const headerRowOptions = [
                    {
                      value: '-1',
                      label: 'No header row',
                      description: 'Start importing at row 1',
                    },
                    ...activeMapperSheet.raw_rows.slice(0, 20).map((r, rIdx) => {
                      const preview = r
                        .filter((c): c is string => Boolean(c && c.trim()))
                        .slice(0, 4)
                        .join(' · ');
                      return {
                        value: String(rIdx),
                        label: `Row ${rIdx + 1}`,
                        description: preview || 'Blank row',
                      };
                    }),
                  ];

                  const totalMapped = MAPPING_FIELDS.filter(
                    ({ key }) =>
                      activeOverride.mapping[key] !== null &&
                      activeOverride.mapping[key] !== undefined
                  ).length;
                  const optionalMappedCount = OPTIONAL_MAPPING_FIELDS.filter(
                    ({ key }) =>
                      activeOverride.mapping[key] !== null &&
                      activeOverride.mapping[key] !== undefined
                  ).length;
                  const hasRequiredMappings =
                    activeOverride.mapping.amount != null &&
                    (activeOverride.mapping.paid_on != null || activeOverride.mapping.day != null);
                  const showOptional = optionalFieldsOpen ?? optionalMappedCount > 0;

                  const renderMappingSelector = ({
                    key,
                    label,
                  }: {
                    key: SheetColumnField;
                    label: string;
                  }) => {
                    const selectedIdx = activeOverride.mapping[key];
                    const sampleVal =
                      selectedIdx !== null && selectedIdx !== undefined
                        ? (sampleRow[selectedIdx] ?? '').trim()
                        : '';
                    return (
                      <div key={key} className="min-w-0">
                        <Selector
                          size="sm"
                          width="100%"
                          hasClear
                          label={label}
                          placeholder="Not mapped"
                          description={sampleVal ? `e.g. "${sampleVal}"` : undefined}
                          options={columnOptions}
                          value={
                            selectedIdx === null || selectedIdx === undefined
                              ? null
                              : String(selectedIdx)
                          }
                          onChange={(val) => {
                            const idx = val === null ? null : Number(val);
                            applySheetOverride(activeMapperSheet, {
                              ...activeOverride,
                              mapping: {
                                ...activeOverride.mapping,
                                [key]: idx,
                              } as Partial<Record<SheetColumnField, number | null>>,
                            });
                          }}
                        />
                      </div>
                    );
                  };

                  return (
                    <div className="rounded-[var(--radius-container,12px)] border border-[var(--color-border)] bg-[var(--color-background-muted)] p-4 grid gap-4 min-w-0">
                      <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap">
                        <HStack vAlign="center" gap={2} wrap="wrap">
                          <Text type="label" weight="semibold">
                            Column mapping
                          </Text>
                          <Badge
                            variant={hasRequiredMappings ? 'success' : 'warning'}
                            label={`${totalMapped} mapped`}
                          />
                        </HStack>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          label="Reset to auto"
                          onClick={() => {
                            setOptionalFieldsOpen(null);
                            applySheetOverride(
                              activeMapperSheet,
                              initialSheetOverride(activeMapperSheet)
                            );
                          }}
                        />
                      </HStack>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        {sheets.length > 1 ? (
                          <div className="sm:col-span-6 min-w-0">
                            <Selector
                              size="sm"
                              width="100%"
                              label="Sheet to configure"
                              options={sheets.map((s) => ({ value: s.name, label: s.name }))}
                              value={activeMapperSheet.name}
                              onChange={(val) => {
                                if (!val) return;
                                setMapperSheet(val);
                                setOptionalFieldsOpen(null);
                                if (activeSheet !== '__all__') setActiveSheet(val);
                              }}
                            />
                          </div>
                        ) : null}

                        <div
                          className={
                            sheets.length > 1 ? 'sm:col-span-6 min-w-0' : 'sm:col-span-12 min-w-0'
                          }
                        >
                          <Selector
                            size="sm"
                            width="100%"
                            label="Header / start row"
                            options={headerRowOptions}
                            value={String(activeOverride.headerRowIndex)}
                            onChange={(val) => {
                              if (val === null) return;
                              applySheetOverride(activeMapperSheet, {
                                ...activeOverride,
                                headerRowIndex: Number(val),
                              });
                            }}
                          />
                        </div>

                        <div className="sm:col-span-8 min-w-0">
                          <TextInput
                            size="sm"
                            width="100%"
                            label="Default source"
                            placeholder="e.g. Acme Corp"
                            value={activeOverride.defaultSource}
                            onChange={(val) =>
                              applySheetOverride(activeMapperSheet, {
                                ...activeOverride,
                                defaultSource: val,
                              })
                            }
                          />
                        </div>

                        <div className="sm:col-span-4 min-w-0">
                          <TextInput
                            size="sm"
                            width="100%"
                            label="Default year"
                            inputMode="numeric"
                            placeholder="2026"
                            value={activeOverride.defaultYear}
                            onChange={(val) =>
                              applySheetOverride(activeMapperSheet, {
                                ...activeOverride,
                                defaultYear: val,
                              })
                            }
                          />
                        </div>
                      </div>

                      <div className="bg-[var(--color-background-surface)] border border-[var(--color-border)] rounded-[10px] p-3.5 grid gap-3 min-w-0">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {CORE_MAPPING_FIELDS.map(renderMappingSelector)}
                        </div>

                        <Divider />

                        <div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            icon={
                              <ChevronDownIcon
                                className={`size-4 transition-transform duration-150 ${
                                  showOptional ? 'rotate-180' : ''
                                }`}
                                aria-hidden="true"
                              />
                            }
                            endContent={<Badge label={`${optionalMappedCount} mapped`} />}
                            label="Optional paystub fields (Gross, Tax, Deductions, Hours, Note)"
                            onClick={() => setOptionalFieldsOpen(!showOptional)}
                          />
                        </div>

                        {showOptional ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {OPTIONAL_MAPPING_FIELDS.map(renderMappingSelector)}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })()
              ) : null}

              {tableScroll.canLeft || tableScroll.canRight ? (
                <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--color-text-secondary)]">
                  <span>Scroll sideways using the bar below, Shift + wheel, or buttons</span>
                  <HStack gap={1.5}>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      label="Left"
                      icon={<ChevronLeftIcon className="size-3.5" aria-hidden="true" />}
                      isDisabled={!tableScroll.canLeft}
                      onClick={() => tableScrollRef.current?.scrollBy({ left: -260, behavior: 'smooth' })}
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      label="Right"
                      endContent={<ChevronRightIcon className="size-3.5" aria-hidden="true" />}
                      isDisabled={!tableScroll.canRight}
                      onClick={() => tableScrollRef.current?.scrollBy({ left: 260, behavior: 'smooth' })}
                    />
                  </HStack>
                </div>
              ) : null}

              <div
                ref={tableScrollRef}
                tabIndex={0}
                role="region"
                aria-label="Imported rows preview"
                style={{ '--scroll-bg': 'var(--color-background-surface)' } as CSSProperties}
                className="w-full min-w-0 max-h-[46dvh] overflow-auto payday-scroll rounded-[var(--radius-container,12px)] border border-[var(--color-border)] bg-[var(--color-background-surface)]"
              >
                <table className="payday-table text-sm">
                  <caption className="sr-only">Parsed paycheques ready to import</caption>
                  <thead className="sticky top-0 z-10 bg-[var(--color-background-surface)]">
                    <tr>
                      <th scope="col" className="p-2">Source</th>
                      <th scope="col" className="p-2">Pay date</th>
                      {MONEY_FIELDS.map(([field, label]) => (
                        <th scope="col" key={field} className="p-2 text-right">
                          {label}
                        </th>
                      ))}
                      <th scope="col" className="p-2">Status</th>
                      <th scope="col" className="p-2">
                        <span className="sr-only">Remove</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRowEntries.map(({ row, idx: i, status }) => (
                      <tr
                        key={row._id}
                        className={
                          status.tone === 'down'
                            ? 'bg-red-500/5'
                            : status.tone === 'warn'
                              ? 'bg-amber-500/10'
                              : undefined
                        }
                      >
                        <td className="p-1.5">
                          <input
                            list="importSourceNames"
                            aria-label={`Source, row ${i + 1}`}
                            value={row.source_name ?? ''}
                            onChange={(e) => updateRow(row._id, { source_name: e.target.value })}
                            className={`min-w-[155px] w-full ${CONTROL_CLASS}`}
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            type="date"
                            aria-label={`Pay date, row ${i + 1}`}
                            value={row.paid_on ?? ''}
                            onChange={(e) =>
                              updateRow(row._id, { paid_on: e.target.value || null })
                            }
                            className={`num min-w-[132px] ${CONTROL_CLASS}`}
                          />
                        </td>
                        {MONEY_FIELDS.map(([field, label]) => (
                          <td key={field} className="p-1.5">
                            <input
                              inputMode="decimal"
                              aria-label={`${label}, row ${i + 1}`}
                              value={row[field] ?? ''}
                              placeholder={
                                (row.document_type === 'cheque' ||
                                  row.document_type === 'deposit') &&
                                field !== 'amount'
                                  ? '—'
                                  : undefined
                              }
                              onChange={(e) =>
                                updateRow(row._id, { [field]: e.target.value.trim() || null })
                              }
                              className={`num min-w-[88px] w-[92px] text-right ${CONTROL_CLASS}`}
                            />
                          </td>
                        ))}
                        <td className={`p-2 text-[13px] ${TONE_CLASS[status.tone]}`}>
                          <span className="inline-flex items-center gap-1.5 min-w-[155px] whitespace-normal leading-snug">
                            <i
                              aria-hidden
                              className={`size-2 shrink-0 rounded-full ${DOT_CLASS[status.tone]}`}
                            />
                            {status.text}
                          </span>
                        </td>
                        <td className="p-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            label="Remove"
                            onClick={() =>
                              setRows((prev) => prev.filter((r) => r._id !== row._id))
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <datalist id="importSourceNames">
                  {sources.map((s) => (
                    <option key={s.id} value={s.name} />
                  ))}
                </datalist>
              </div>

              <HStack gap={3} hAlign="between" vAlign="center" wrap="wrap">
                <CheckboxInput
                  label="Add new income sources for names that don't exist yet"
                  value={autoCreate}
                  onChange={setAutoCreate}
                />
                {blocked > 0 ? (
                  <Badge variant="error" label={`${blocked} need attention`} />
                ) : null}
              </HStack>
            </>
          )}

          <SessionErrorBanner error={err} sessionExpired={sessionExpired} />
            </VStack>
          </div>

          <Divider />

          <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
            {meta ? (
              <Button
                type="button"
                variant="secondary"
                label="Choose another file"
                isDisabled={Boolean(pending)}
                onClick={reset}
              />
            ) : (
              <span />
            )}
            <HStack gap={2} wrap="wrap">
              <Button
                type="button"
                variant="secondary"
                label="Cancel"
                isDisabled={pending === 'import'}
                onClick={() => {
                  reset();
                  setIsOpen(false);
                }}
              />
              {meta ? (
                <Button
                  type="button"
                  variant="primary"
                  label={
                    pending === 'import'
                      ? 'Importing…'
                      : `Import ${rows.length} paycheque${rows.length === 1 ? '' : 's'}`
                  }
                  isLoading={pending === 'import'}
                  isDisabled={Boolean(pending) || rows.length === 0 || blocked > 0}
                  onClick={() => void handleImport()}
                />
              ) : null}
            </HStack>
          </HStack>
        </div>
      </Dialog>
    </>
  );
}
