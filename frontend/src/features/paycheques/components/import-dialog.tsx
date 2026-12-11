'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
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
import { plural } from '@/lib/utils';
import type { Source } from '@/types/payday';
import { importPaychequesAction, undoImportBatchAction } from '../actions/import-paycheques';
import {
  flagImportDuplicates,
  importRowKey,
  reconcileEditedImportRow,
} from '../lib/import-row-reconcile';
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

type Row = ParsedRow & { _id: number; _file: string };
type Status = { tone: 'down' | 'warn' | 'up' | 'skip'; text: string; fields?: Set<string> };
type FileKind = 'table' | 'pdf' | 'image';
type FileEntry = {
  key: string;
  file: File;
  status: 'queued' | 'reading' | 'done' | 'failed';
  error?: string;
  meta?: Omit<ParseResponse, 'rows'>;
};
type SheetEntry = ParsedSheetPreview & { key: string; fileKey: string; label: string };
type ImportBatch = { logId: number; count: number };

const ACCEPT = '.csv,.tsv,.xlsx,.xlsm,.ods,.pdf,.png,.jpg,.jpeg,.webp';
const MONEY_FIELDS = [
  ['amount', 'Take-home'],
  ['gross', 'Gross'],
  ['tax', 'Tax'],
  ['deductions', 'Deductions'],
  ['reimbursement', 'Reimb.'],
] as const;
const READ_AS: Record<ParseResponse['parser_used'], string> = {
  tabular: 'spreadsheet',
  pdf_text: 'PDF text',
  vision: 'local vision AI',
  ocr: 'scan (OCR)',
};
const KIND_HINT: Record<FileKind, string> = {
  table: 'Reading spreadsheet rows…',
  pdf: 'Reading PDF text and tables. Scanned pages can take up to a minute.',
  image: 'Scanning the photo with local OCR. This can take up to a minute.',
};
const FILE_STATUS_LABEL: Record<FileEntry['status'], string> = {
  queued: 'Waiting',
  reading: 'Reading…',
  done: 'Done',
  failed: 'Failed',
};
const TONE_CLASS = {
  down: 'text-[var(--destructive)]',
  warn: 'text-[var(--text-primary)]',
  up: 'text-[var(--success)]',
  skip: 'text-[var(--text-muted)]',
} as const;
const DOT_CLASS = {
  down: 'bg-[var(--destructive)]',
  warn: 'bg-[var(--warning)]',
  up: 'bg-[var(--success)]',
  skip: 'bg-[var(--border)]',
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
  { key: 'reimbursement', label: 'Reimbursements' },
  { key: 'hours', label: 'Hours' },
  { key: 'note', label: 'Note / type' },
];

const CONTROL_CLASS =
  'h-[36px] px-2.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-1)] text-[13px] text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] aria-[invalid=true]:border-[var(--destructive)]';

let nextRowId = 0;
let nextFileId = 0;

function fileKind(name: string): FileKind {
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

const sheetKey = (fileKey: string, name: string | null | undefined) => `${fileKey}/${name ?? ''}`;
const rowSheetKey = (row: Row) => (row.sheet_name ? sheetKey(row._file, row.sheet_name) : null);

function rowStatus(row: Row, isDuplicate: boolean): Status {
  if (isDuplicate && !row.allow_duplicate) return { tone: 'skip', text: 'Duplicate — skipping' };
  const check = importRowSchema.safeParse(row);
  if (!check.success) {
    return {
      tone: 'down',
      text: check.error.issues[0].message,
      fields: new Set(check.error.issues.map((issue) => String(issue.path[0] ?? ''))),
    };
  }
  if (isDuplicate) return { tone: 'warn', text: 'Importing anyway as a second copy' };
  if (row.warnings.length > 0) return { tone: 'warn', text: row.warnings[0] };
  if (row.confidence < 0.85) return { tone: 'warn', text: 'Check against your paystub' };
  return { tone: 'up', text: 'Ready' };
}

export function ImportDialog({ sources }: { sources: Source[] }) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const remapAbortRef = useRef<AbortController | null>(null);
  const remapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { toast, errorToast, userRole, importDialogOpen, closeImportDialog } = useDialogs();

  const [files, setFiles] = useState<FileEntry[]>([]);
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
  const [remapping, setRemapping] = useState(false);
  const [lastImport, setLastImport] = useState<ImportBatch | null>(null);
  const [undoConfirm, setUndoConfirm] = useState<(ImportBatch & { completed: number }) | null>(
    null
  );
  const [undoPending, setUndoPending] = useState(false);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const tableScrollRef = useRef<HTMLDivElement>(null);
  const [tableScroll, setTableScroll] = useState({ canLeft: false, canRight: false });

  const doneFiles = files.filter((f) => f.status === 'done');
  const reviewing = pending !== 'parse' && doneFiles.length > 0;
  const multiFile = doneFiles.length > 1;
  const duplicateFlags = flagImportDuplicates(rows);
  const skipFlags = rows.map((r, i) => duplicateFlags[i] && !r.allow_duplicate);
  const statuses = rows.map((r, i) => rowStatus(r, duplicateFlags[i]));
  const rowsToImport = rows.filter((_, i) => !skipFlags[i]);
  const skippedCount = rows.length - rowsToImport.length;
  const blocked = statuses.filter((s, i) => !skipFlags[i] && s.tone === 'down').length;
  const missingSource = rows.some((r) => !r.source_name?.trim());
  const fileNameByKey = new Map(files.map((f) => [f.key, f.file.name]));
  const sheets: SheetEntry[] = doneFiles.flatMap((f) =>
    (f.meta?.sheets ?? []).map((s) => ({
      ...s,
      key: sheetKey(f.key, s.name),
      fileKey: f.key,
      label: multiFile ? `${f.file.name} · ${s.name}` : s.name,
    }))
  );
  const sheetTabs = sheets.map((s) => ({
    key: s.key,
    label: s.label,
    count: rows.filter((r) => rowSheetKey(r) === s.key).length,
  }));
  const visibleRowEntries = rows
    .map((row, idx) => ({ row, idx, status: statuses[idx], isDuplicate: duplicateFlags[idx] }))
    .filter(({ row }) => activeSheet === '__all__' || rowSheetKey(row) === activeSheet);
  const activeMapperSheet: SheetEntry | undefined =
    sheets.find((s) => s.key === mapperSheet) ?? sheets[0];
  const activeOverride: SheetOverride | undefined = activeMapperSheet
    ? sheetOverrides[activeMapperSheet.key]
    : undefined;
  const readingIdx = files.findIndex((f) => f.status === 'reading');
  const finishedCount = files.filter((f) => f.status === 'done' || f.status === 'failed').length;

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
  }, [reviewing, visibleRowEntries.length, showMapper]);

  function reset() {
    abortRef.current?.abort();
    abortRef.current = null;
    remapAbortRef.current?.abort();
    remapAbortRef.current = null;
    if (remapTimerRef.current) clearTimeout(remapTimerRef.current);
    remapTimerRef.current = null;
    setRemapping(false);
    setPending('');
    setFiles([]);
    setRows([]);
    setActiveSheet('__all__');
    setShowMapper(false);
    setMapperSheet('');
    setOptionalFieldsOpen(null);
    setSheetOverrides({});
    setDragOver(false);
    setErr('');
    setSessionExpired(false);
    setLastImport(null);
    if (fileRef.current) fileRef.current.value = '';
  }

  function close() {
    if (pending === 'import') return;
    reset();
    closeImportDialog();
  }

  async function handleFiles(list: FileList | null | undefined) {
    const picked = Array.from(list ?? []);
    if (picked.length === 0) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const entries: FileEntry[] = picked.map((file) => ({
      key: `f${nextFileId++}`,
      file,
      status: 'queued',
    }));
    setErr('');
    setSessionExpired(false);
    setLastImport(null);
    setFiles(entries);
    setRows([]);
    setSheetOverrides({});
    setActiveSheet('__all__');
    setPending('parse');

    const setEntry = (key: string, patch: Partial<FileEntry>) =>
      setFiles((prev) => prev.map((f) => (f.key === key ? { ...f, ...patch } : f)));
    const parsedRows: Row[] = [];
    const overrides: Record<string, SheetOverride> = {};
    const failures: string[] = [];
    let firstSheet = '';
    let emptySheet = '';
    let expired = false;

    try {
      for (const entry of entries) {
        if (controller.signal.aborted) return;
        if (expired) {
          setEntry(entry.key, { status: 'failed', error: SESSION_EXPIRED_MESSAGE });
          continue;
        }
        setEntry(entry.key, { status: 'reading' });
        try {
          const body = new FormData();
          body.append('file', entry.file);
          const res = await fetch('/api/paycheques/parse', {
            method: 'POST',
            body,
            signal: controller.signal,
          });
          const data = await res.json().catch(() => ({}));
          if (res.status === 401) {
            expired = true;
            setSessionExpired(true);
            throw new Error(data.error ?? SESSION_EXPIRED_MESSAGE);
          }
          if (!res.ok) throw new Error(data.error ?? `Couldn't read this file (${res.status}).`);
          const { rows: parsed, ...meta } = data as ParseResponse;
          if (parsed.length === 0 && !meta.sheets?.length) {
            throw new Error('No paycheques found in this file.');
          }
          for (const sheet of meta.sheets ?? []) {
            const key = sheetKey(entry.key, sheet.name);
            overrides[key] = initialSheetOverride(sheet);
            firstSheet ||= key;
            if (parsed.length === 0) emptySheet ||= key;
          }
          parsedRows.push(
            ...parsed.map((r) => ({
              ...r,
              raw_source_name: r.raw_source_name ?? r.source_name ?? null,
              _id: nextRowId++,
              _file: entry.key,
            }))
          );
          setEntry(entry.key, { status: 'done', meta });
        } catch (e) {
          if (e instanceof Error && e.name === 'AbortError') return;
          const message = e instanceof Error ? e.message : "Couldn't read this file.";
          failures.push(entries.length > 1 ? `${entry.file.name}: ${message}` : message);
          setEntry(entry.key, { status: 'failed', error: message });
        }
      }

      if (failures.length === entries.length) {
        setFiles([]);
        setErr(failures.join(' '));
        if (fileRef.current) fileRef.current.value = '';
        return;
      }
      setSheetOverrides(overrides);
      setMapperSheet(emptySheet || firstSheet);
      setShowMapper(Boolean(emptySheet));
      setRows(parsedRows);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setPending('');
      }
    }
  }

  function updateRow(id: number, patch: Partial<ParsedRow>) {
    const touchesKey = 'source_name' in patch || 'paid_on' in patch || 'amount' in patch;
    setRows((prev) =>
      prev.map((r) =>
        r._id === id
          ? {
              ...reconcileEditedImportRow(r, patch),
              duplicate_of: touchesKey ? null : r.duplicate_of,
              allow_duplicate: touchesKey ? undefined : r.allow_duplicate,
            }
          : r
      )
    );
  }

  function fillMissingSource(name: string) {
    setRows((prev) =>
      prev.map((r) =>
        (activeSheet === '__all__' || rowSheetKey(r) === activeSheet) && !r.source_name?.trim()
          ? reconcileEditedImportRow(r, { source_name: name })
          : r
      )
    );
  }

  function replaceSheetRows(sheet: SheetEntry, nextRows: ParsedRow[]) {
    setRows((prev) => {
      const inSheet = (r: Row) => rowSheetKey(r) === sheet.key;
      // Client rebuilds don't know saved paycheques or aliases, so keep what the server resolved.
      const sheetRows = prev.filter(inSheet);
      const resolvedNames = new Map(
        sheetRows.flatMap((r) =>
          r.raw_source_name && r.source_name && r.raw_source_name !== r.source_name
            ? [[r.raw_source_name.trim().toLowerCase(), r.source_name] as const]
            : []
        )
      );
      const savedMatches = new Map(
        sheetRows.flatMap((r) => {
          const key = importRowKey(r);
          return key && r.duplicate_of != null ? [[key, r.duplicate_of] as const] : [];
        })
      );
      const rebuilt: Row[] = nextRows.map((r) => {
        const resolved = resolvedNames.get(r.source_name?.trim().toLowerCase() ?? '');
        const row = resolved ? { ...r, source_name: resolved } : r;
        return {
          ...row,
          duplicate_of: row.duplicate_of ?? savedMatches.get(importRowKey(row) ?? '') ?? null,
          _id: nextRowId++,
          _file: sheet.fileKey,
        };
      });
      const firstIdx = prev.findIndex(inSheet);
      const remaining = prev.filter((r) => !inSheet(r));
      if (firstIdx === -1) return [...remaining, ...rebuilt];
      return [...remaining.slice(0, firstIdx), ...rebuilt, ...remaining.slice(firstIdx)];
    });
  }

  async function remapOnServer(sheet: SheetEntry, override: SheetOverride) {
    const entry = files.find((f) => f.key === sheet.fileKey);
    if (!entry) return;
    remapAbortRef.current?.abort();
    const controller = new AbortController();
    remapAbortRef.current = controller;
    try {
      const body = new FormData();
      body.append('file', entry.file);
      body.append('sheet_name', sheet.name);
      body.append('override_json', JSON.stringify(override));
      const res = await fetch('/api/paycheques/parse/remap', {
        method: 'POST',
        body,
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setSessionExpired(true);
        throw new Error(data.error ?? SESSION_EXPIRED_MESSAGE);
      }
      if (!res.ok) throw new Error(data.error ?? `Couldn't update the rows (${res.status}).`);
      setErr('');
      replaceSheetRows(sheet, (data as { rows: ParsedRow[] }).rows);
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return;
      setErr(e instanceof Error ? e.message : "Couldn't update the rows.");
    } finally {
      if (remapAbortRef.current === controller) {
        remapAbortRef.current = null;
        setRemapping(false);
      }
    }
  }

  function applySheetOverride(sheet: SheetEntry, nextOverride: SheetOverride) {
    setSheetOverrides((prev) => ({ ...prev, [sheet.key]: nextOverride }));
    if ((sheet.total_rows ?? 0) > sheet.raw_rows.length) {
      // The preview holds only the first rows, so the server rebuilds the whole sheet.
      setRemapping(true);
      if (remapTimerRef.current) clearTimeout(remapTimerRef.current);
      remapTimerRef.current = setTimeout(() => void remapOnServer(sheet, nextOverride), 400);
      return;
    }
    replaceSheetRows(sheet, buildRowsFromSheetOverride(sheet, nextOverride));
  }

  async function undoImport(batch: ImportBatch, force = false): Promise<void> {
    setUndoPending(true);
    try {
      const res = await undoImportBatchAction(batch.logId, force);
      if (res.success) {
        setUndoConfirm(null);
        setLastImport((cur) => (cur?.logId === batch.logId ? null : cur));
        toast(`Removed ${plural(res.data?.deleted_count ?? 0, 'imported paycheque')}`);
        return;
      }
      if ('completedSplitCount' in res) {
        setUndoConfirm({ ...batch, completed: res.completedSplitCount });
        return;
      }
      setUndoConfirm(null);
      errorToast(res.error, Boolean(res.sessionExpired));
    } catch (e) {
      errorToast(e instanceof Error ? e.message : "Couldn't undo the import. Try again.");
    } finally {
      setUndoPending(false);
    }
  }

  async function handleImport() {
    if (pending || remapping) return;
    setErr('');
    setSessionExpired(false);
    setPending('import');
    const submitted = rowsToImport;
    try {
      const res = await importPaychequesAction({
        rows: submitted,
        auto_create_sources: autoCreate,
        parse_log_id: doneFiles.length === 1 ? (doneFiles[0].meta?.parse_log_id ?? null) : null,
      });
      if (!res.success) {
        setErr(res.error);
        setSessionExpired(Boolean(res.sessionExpired));
        return;
      }
      const data = res.data!;
      const skipped = data.skipped_duplicates + skippedCount;
      const parts = [
        `Imported ${data.imported_count}`,
        `skipped ${plural(skipped, 'duplicate')}`,
      ];
      if (data.created_sources > 0) {
        parts.push(`created ${plural(data.created_sources, 'source')}`);
      }
      const batch =
        data.import_log_id && data.imported_count > 0
          ? { logId: data.import_log_id, count: data.imported_count }
          : null;
      if (data.imported_count > 0 || skipped > 0 || data.error_count === 0) {
        toast(parts.join(' · '), batch ? () => undoImport(batch) : undefined);
      }
      if (data.error_count === 0) {
        reset();
        closeImportDialog();
        return;
      }
      setLastImport(batch);
      const failed = new Map(data.errors.map((e) => [e.row, e.error]));
      const failedRows = submitted.flatMap((r, i) => {
        const error = failed.get(i + 1);
        return error ? [{ ...r, warnings: [error] }] : [];
      });
      setRows(failedRows);
      if (
        activeSheet !== '__all__' &&
        failedRows.length > 0 &&
        !failedRows.some((r) => rowSheetKey(r) === activeSheet)
      ) {
        setActiveSheet(rowSheetKey(failedRows[0]) ?? '__all__');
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
      <Dialog
        isOpen={importDialogOpen}
        onOpenChange={(open) => {
          if (!open) close();
        }}
        width={reviewing ? 'min(1120px, calc(100vw - 24px))' : 560}
        maxHeight="88dvh"
        purpose="form"
        padding={5}
      >
        <div className="flex flex-col flex-1 min-h-0 min-w-0 gap-4">
          <DialogHeader
            title="Import paycheques"
            subtitle={
              reviewing
                ? 'Check each row and fix anything flagged. Rows already saved are skipped.'
                : 'Upload spreadsheets (CSV, TSV, XLSX), paystub PDFs, or photos. Processed locally.'
            }
            onOpenChange={(open) => {
              if (!open) close();
            }}
          />

          <div
            ref={bodyScrollRef}
            className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden -mx-1 px-1 py-0.5"
          >
            <VStack gap={4} className="min-w-0 w-full">

          {!reviewing ? (
            pending === 'parse' && files.length > 0 ? (
              <VStack
                gap={3}
                padding={4}
                className="rounded-[var(--radius-container,12px)] border border-[var(--border-subtle)] bg-[var(--surface-2)]"
                role="status"
                aria-busy="true"
              >
                <ProgressBar
                  label={
                    readingIdx === -1
                      ? 'Finishing up…'
                      : files.length > 1
                        ? `Reading ${readingIdx + 1} of ${files.length}: ${files[readingIdx].file.name}`
                        : `Reading ${files[readingIdx].file.name}`
                  }
                  value={finishedCount}
                  max={files.length}
                  isIndeterminate={files.length === 1}
                />

                {readingIdx !== -1 ? (
                  <Text as="p" type="supporting" color="secondary">
                    {KIND_HINT[fileKind(files[readingIdx].file.name)]}
                  </Text>
                ) : null}

                {files.length > 1 ? (
                  <ul className="grid gap-1.5 text-[13px]">
                    {files.map((f) => (
                      <li key={f.key} className="flex items-center justify-between gap-3 min-w-0">
                        <span className="truncate">
                          {f.file.name}{' '}
                          <span className="text-[var(--text-muted)] num">
                            ({formatSize(f.file.size)})
                          </span>
                        </span>
                        <span
                          className={`shrink-0 font-medium ${
                            f.status === 'failed'
                              ? 'text-[var(--destructive)]'
                              : f.status === 'done'
                                ? 'text-[var(--success)]'
                                : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {FILE_STATUS_LABEL[f.status]}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}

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
                  void handleFiles(e.dataTransfer.files);
                }}
                className={`grid gap-2 text-[14px] font-medium rounded-[var(--radius-container,12px)] border border-dashed p-5 transition-colors duration-150 ${
                  dragOver
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border)] bg-[var(--surface-2)]'
                }`}
              >
                <label htmlFor="importFileInput" className="text-[var(--text-primary)]">
                  Choose paystubs, cheques, or spreadsheets
                </label>
                <input
                  id="importFileInput"
                  ref={fileRef}
                  type="file"
                  multiple
                  accept={ACCEPT}
                  className="py-2 px-2.5 rounded-[var(--radius-element,10px)] border border-[var(--border-subtle)] bg-[var(--surface-1)] text-[14px] cursor-pointer"
                  onChange={(e) => void handleFiles(e.target.files)}
                />
                <Text as="p" type="supporting" color="secondary">
                  Drop one or more files here or browse (up to 10 MB each). Review every parsed row
                  before saving.
                </Text>
                <div>
                  <a
                    href={SAMPLE_CSV_HREF}
                    download="chequemate-template.csv"
                    className="text-[13px] font-medium text-[var(--accent-text)] hover:underline"
                  >
                    Download sample CSV template
                  </a>
                </div>
              </div>
            )
          ) : (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <ul className="grid gap-1.5 text-[13px] text-[var(--text-muted)] min-w-0">
                  {files.map((f) => {
                    if (f.status === 'failed') {
                      return (
                        <li key={f.key} className="text-[var(--destructive)]">
                          <span className="font-semibold">{f.file.name}</span> · couldn&apos;t
                          read: {f.error}
                        </li>
                      );
                    }
                    const meta = f.meta;
                    if (!meta) return null;
                    const count = rows.filter((r) => r._file === f.key).length;
                    return (
                      <li key={f.key}>
                        <span className="font-semibold text-[var(--text-primary)]">
                          {meta.filename}
                        </span>{' '}
                        · <span className="num">{count}</span> row{count === 1 ? '' : 's'} · read
                        as {READ_AS[meta.parser_used]}
                        {meta.used_llm_fallback ? ' with local AI' : ''}
                        {meta.parse_log_id && (userRole === 'DEVELOPER' || userRole === 'ADMIN') ? (
                          <>
                            {' '}
                            ·{' '}
                            <Link
                              href={`/paycheques/logs/${meta.parse_log_id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[var(--accent-text)] font-medium hover:underline"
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
                          <span className="block mt-0.5 text-[var(--warning)] font-medium">
                            {meta.warnings.join(' · ')}
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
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
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Sheets">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeSheet === '__all__'}
                      onClick={() => setActiveSheet('__all__')}
                      className={`relative isolate overflow-hidden h-[34px] px-3 rounded-full text-[13px] font-medium border transition-colors cursor-pointer ${
                        activeSheet === '__all__'
                          ? 'text-[var(--on-accent)] border-[var(--accent)]'
                          : 'bg-[var(--surface-1)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--surface-2)]'
                      }`}
                    >
                      {activeSheet === '__all__' ? (
                        <motion.span
                          layoutId="import-sheet-tab-pill"
                          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                          className="absolute inset-0 rounded-full bg-[var(--accent)] -z-10"
                          aria-hidden="true"
                        />
                      ) : null}
                      All (<span className="num">{rows.length}</span>)
                    </button>
                    {sheetTabs.map((tab) => {
                      const selected = activeSheet === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => {
                            setActiveSheet(tab.key);
                            setMapperSheet(tab.key);
                            setOptionalFieldsOpen(null);
                          }}
                          className={`relative isolate overflow-hidden h-[34px] px-3 rounded-full text-[13px] font-medium border transition-colors cursor-pointer ${
                            selected
                              ? 'text-[var(--on-accent)] border-[var(--accent)]'
                              : 'bg-[var(--surface-1)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--surface-2)]'
                          }`}
                        >
                          {selected ? (
                            <motion.span
                              layoutId="import-sheet-tab-pill"
                              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                              className="absolute inset-0 rounded-full bg-[var(--accent)] -z-10"
                              aria-hidden="true"
                            />
                          ) : null}
                          {tab.label} (<span className="num">{tab.count}</span>)
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {showMapper && activeMapperSheet && activeOverride ? (
                (() => {
                  const totalRows = activeMapperSheet.total_rows ?? activeMapperSheet.raw_rows.length;
                  const isTruncated = totalRows > activeMapperSheet.raw_rows.length;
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
                    <div className="rounded-[var(--radius-container,12px)] border border-[var(--border-subtle)] bg-[var(--surface-2)] p-4 grid gap-4 min-w-0">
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

                      {isTruncated ? (
                        <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                          Showing first {activeMapperSheet.raw_rows.length} of {totalRows} rows.
                          Your mapping applies to every row.
                          {remapping ? ' Updating rows…' : ''}
                        </Text>
                      ) : null}

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        {sheets.length > 1 ? (
                          <div className="sm:col-span-6 min-w-0">
                            <Selector
                              size="sm"
                              width="100%"
                              label="Sheet to configure"
                              options={sheets.map((s) => ({ value: s.key, label: s.label }))}
                              value={activeMapperSheet.key}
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

                      <div className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-[10px] p-3.5 grid gap-3 min-w-0">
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
                            label="Optional paystub fields (Gross, Tax, Deductions, Reimbursements, Hours, Note)"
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
                <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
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
                aria-busy={remapping}
                style={{ '--scroll-bg': 'var(--surface-1)' } as CSSProperties}
                className="w-full min-w-0 max-h-[46dvh] overflow-auto payday-scroll rounded-[var(--radius-container,12px)] border border-[var(--border-subtle)] bg-[var(--surface-1)]"
              >
                <table className="payday-table text-sm">
                  <caption className="sr-only">Parsed paycheques ready to import</caption>
                  <thead className="sticky top-0 z-10 bg-[var(--surface-1)]">
                    <tr>
                      {multiFile ? <th scope="col" className="p-2">File</th> : null}
                      <th scope="col" className="p-2">Source</th>
                      <th scope="col" className="p-2">Pay date</th>
                      {MONEY_FIELDS.map(([field, label]) => (
                        <th scope="col" key={field} className="p-2 text-right">
                          {label}
                        </th>
                      ))}
                      <th scope="col" className="p-2 text-right">Hours</th>
                      <th scope="col" className="p-2">Note</th>
                      <th scope="col" className="p-2">Status</th>
                      <th scope="col" className="p-2">
                        <span className="sr-only">Remove</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRowEntries.map(({ row, idx: i, status, isDuplicate }) => (
                      <tr
                        key={row._id}
                        className={
                          status.tone === 'down'
                            ? 'bg-[var(--destructive-soft)]'
                            : status.tone === 'warn'
                              ? 'bg-[var(--warning-soft)]'
                              : undefined
                        }
                      >
                        {multiFile ? (
                          <td className="p-2 text-[13px] text-[var(--text-muted)]">
                            <span className="block max-w-[140px] truncate" title={fileNameByKey.get(row._file)}>
                              {fileNameByKey.get(row._file)}
                            </span>
                          </td>
                        ) : null}
                        <td className="p-1.5">
                          <input
                            list="importSourceNames"
                            aria-label={`Source, row ${i + 1}`}
                            aria-invalid={status.fields?.has('source_name') || undefined}
                            value={row.source_name ?? ''}
                            onChange={(e) => updateRow(row._id, { source_name: e.target.value })}
                            className={`min-w-[155px] w-full ${CONTROL_CLASS}`}
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            type="date"
                            aria-label={`Pay date, row ${i + 1}`}
                            aria-invalid={status.fields?.has('paid_on') || undefined}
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
                              aria-invalid={status.fields?.has(field) || undefined}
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
                        <td className="p-1.5">
                          <input
                            type="number"
                            inputMode="decimal"
                            min={0}
                            step="0.01"
                            aria-label={`Hours, row ${i + 1}`}
                            aria-invalid={status.fields?.has('hours') || undefined}
                            value={row.hours ?? ''}
                            onChange={(e) =>
                              updateRow(row._id, {
                                hours: e.target.value === '' ? null : Number(e.target.value),
                              })
                            }
                            className={`num min-w-[72px] w-[76px] text-right ${CONTROL_CLASS}`}
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            aria-label={`Note, row ${i + 1}`}
                            aria-invalid={status.fields?.has('note') || undefined}
                            value={row.note ?? ''}
                            onChange={(e) => updateRow(row._id, { note: e.target.value || null })}
                            className={`min-w-[160px] w-full ${CONTROL_CLASS}`}
                          />
                        </td>
                        <td className={`p-2 text-[13px] ${TONE_CLASS[status.tone]}`}>
                          <span className="inline-flex items-center gap-1.5 min-w-[155px] whitespace-normal leading-snug">
                            <i
                              aria-hidden
                              className={`size-2 shrink-0 rounded-full ${DOT_CLASS[status.tone]}`}
                            />
                            {status.text}
                          </span>
                          {isDuplicate ? (
                            <div className="mt-1">
                              <CheckboxInput
                                size="sm"
                                label="Import anyway"
                                value={Boolean(row.allow_duplicate)}
                                onChange={(checked) =>
                                  setRows((prev) =>
                                    prev.map((r) =>
                                      r._id === row._id ? { ...r, allow_duplicate: checked } : r
                                    )
                                  )
                                }
                              />
                            </div>
                          ) : null}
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
                <HStack gap={2} wrap="wrap">
                  {skippedCount > 0 ? (
                    <Badge label={`${plural(skippedCount, 'duplicate')} will be skipped`} />
                  ) : null}
                  {blocked > 0 ? (
                    <Badge variant="error" label={`${blocked} need attention`} />
                  ) : null}
                </HStack>
              </HStack>
            </>
          )}

          <SessionErrorBanner error={err} sessionExpired={sessionExpired} />
          {lastImport ? (
            <div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                label={`Undo this import (${plural(lastImport.count, 'row')})`}
                isLoading={undoPending}
                isDisabled={undoPending || Boolean(pending)}
                onClick={() => void undoImport(lastImport)}
              />
            </div>
          ) : null}
            </VStack>
          </div>

          <Divider />

          <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
            {reviewing ? (
              <Button
                type="button"
                variant="secondary"
                label="Choose other files"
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
                onClick={close}
              />
              {reviewing ? (
                <Button
                  type="button"
                  variant="primary"
                  label={
                    pending === 'import'
                      ? 'Importing…'
                      : `Import ${plural(rowsToImport.length, 'paycheque')}`
                  }
                  isLoading={pending === 'import'}
                  isDisabled={
                    Boolean(pending) || remapping || rowsToImport.length === 0 || blocked > 0
                  }
                  onClick={() => void handleImport()}
                />
              ) : null}
            </HStack>
          </HStack>
        </div>
      </Dialog>

      <AlertDialog
        isOpen={undoConfirm !== null}
        onOpenChange={(open) => {
          if (!open && !undoPending) setUndoConfirm(null);
        }}
        title="Undo this import?"
        description={
          undoConfirm
            ? `${plural(undoConfirm.completed, 'transfer')} from these paycheques ${
                undoConfirm.completed === 1 ? 'is' : 'are'
              } already marked moved. Undoing deletes all ${plural(
                undoConfirm.count,
                'imported paycheque'
              )} and their splits anyway.`
            : ''
        }
        cancelLabel="Keep them"
        actionLabel={undoPending ? 'Undoing…' : 'Delete anyway'}
        actionVariant="destructive"
        isActionLoading={undoPending}
        onAction={() => {
          if (undoConfirm) void undoImport(undoConfirm, true);
        }}
      />
    </>
  );
}
