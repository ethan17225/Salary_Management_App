'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpTrayIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Selector } from '@astryxdesign/core/Selector';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { PageHeader } from '@/components/layout/page-header';
import { useDialogs } from '@/components/ui/dialog-provider';
import { ExportButton } from '@/components/ui/export-button';
import { PaychequeSplitBreakdown } from './paycheque-split-breakdown';
import type { AllocationRule } from '@/lib/allocation-engine';
import { computePaychequeBreakdown } from '@/lib/tax-intelligence';
import {
  copyTextToClipboard,
  dateLabel,
  matchesPaychequeSearch,
  monthLabel,
  pad,
  plural,
  sumCents,
  withYearQuery,
} from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import { bulkPaychequesAction } from '../actions/bulk-paycheques';
import type { Paycheque, Source } from '@/types/payday';
import type { PaychequeFilterParams } from '../types/paycheque-types';

interface PaychequeLedgerProps {
  sources: Source[];
  paycheques: Paycheque[];
  allocations?: AllocationRule[];
  years: number[];
  initialFilters?: PaychequeFilterParams;
}

const MONTH_OPTIONS = [
  { value: '', label: 'All months' },
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

const SORTS = ['date_desc', 'date_asc', 'amount_desc', 'amount_asc', 'source_asc', 'source_desc'] as const;
type LedgerSort = (typeof SORTS)[number];
const SORT_OPTIONS: { value: LedgerSort; label: string }[] = [
  { value: 'date_desc', label: 'Newest first' },
  { value: 'date_asc', label: 'Oldest first' },
  { value: 'amount_desc', label: 'Highest amount' },
  { value: 'amount_asc', label: 'Lowest amount' },
  { value: 'source_asc', label: 'Source A–Z' },
  { value: 'source_desc', label: 'Source Z–A' },
];
const DEFAULT_DIR: Record<string, LedgerSort> = {
  date: 'date_desc',
  amount: 'amount_desc',
  source: 'source_asc',
};
const toSort = (v?: string): LedgerSort =>
  SORTS.includes(v as LedgerSort) ? (v as LedgerSort) : 'date_desc';

function normalizeYearFilter(year?: string): string {
  if (year === 'all') return 'all';
  return year && /^\d{4}$/.test(year) ? year : 'all';
}

function normalizeMonthFilter(month?: string): string {
  if (!month || month === 'all') return '';
  const n = Number(month);
  if (!Number.isInteger(n) || n < 1 || n > 12) return '';
  return pad(n);
}

export function PaychequeLedger({
  sources,
  paycheques,
  allocations = [],
  years,
  initialFilters,
}: PaychequeLedgerProps) {
  const { fmt } = useMoney();
  const searchParams = useSearchParams();
  const importQuery = searchParams.get('import');
  const [fYear, setFYear] = useState(() => normalizeYearFilter(initialFilters?.year));
  const [fMonth, setFMonth] = useState(() => normalizeMonthFilter(initialFilters?.month));
  const [fSource, setFSource] = useState(initialFilters?.source || '');
  const [fSearch, setFSearch] = useState(initialFilters?.q || '');
  const [fSort, setFSort] = useState<LedgerSort>(() => toSort(initialFilters?.sort));
  const [expandedSplitId, setExpandedSplitId] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copyAnnouncement, setCopyAnnouncement] = useState('');
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastCopyAnnouncementRef = useRef('');
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [bulkSource, setBulkSource] = useState('');
  const [bulkPending, setBulkPending] = useState<'' | 'delete' | 'reassign'>('');
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const { openPaychequeDialog, openImportDialog, toast, errorToast } = useDialogs();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (importQuery !== '1') return;
    const params = new URLSearchParams(window.location.search);
    params.delete('import');
    const qs = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
    openImportDialog();
  }, [importQuery, openImportDialog]);

  useEffect(() => {
    setFYear(normalizeYearFilter(initialFilters?.year));
    setFMonth(normalizeMonthFilter(initialFilters?.month));
    setFSource(initialFilters?.source || '');
    setFSearch(initialFilters?.q || '');
    setFSort(toSort(initialFilters?.sort));
  }, [
    initialFilters?.year,
    initialFilters?.month,
    initialFilters?.source,
    initialFilters?.q,
    initialFilters?.sort,
  ]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (fYear) params.set('year', fYear);
    if (fMonth) params.set('month', fMonth);
    if (fSource) params.set('source', fSource);
    if (fSearch.trim()) params.set('q', fSearch.trim());
    if (fSort !== 'date_desc') params.set('sort', fSort);
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [fYear, fMonth, fSource, fSearch, fSort]);

  const hasActiveAllocations = useMemo(
    () => allocations.some((r) => Boolean(r.active) && ((r.weight_bps ?? 0) > 0 || (r.fixed_cents ?? 0) > 0)),
    [allocations]
  );

  const srcById = useMemo(() => {
    const map = new Map(sources.map((s) => [s.id, s]));
    return (id: number) => map.get(id) || { name: 'Unknown', color: 'var(--text-muted)' };
  }, [sources]);

  const filteredRows = useMemo(() => {
    return paycheques.filter(
      (p) =>
        (!fYear || fYear === 'all' || p.paid_on.startsWith(`${fYear}-`)) &&
        (!fMonth || p.paid_on.slice(5, 7) === fMonth) &&
        (!fSource || p.source_id === +fSource) &&
        matchesPaychequeSearch(p, srcById(p.source_id).name, fSearch)
    );
  }, [paycheques, fYear, fMonth, fSource, fSearch, srcById]);

  // Bulk actions only ever touch rows the user can see.
  useEffect(() => {
    setSelected((prev) => {
      if (prev.size === 0) return prev;
      const visible = new Set(filteredRows.map((p) => p.id));
      const next = new Set([...prev].filter((id) => visible.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [filteredRows]);

  const selectedCount = selected.size;
  const allVisibleSelected = filteredRows.length > 0 && selectedCount === filteredRows.length;

  function toggleSelected(id: number, checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  async function runBulk(action: 'delete' | 'reassign') {
    if (bulkPending) return;
    const ids = [...selected];
    const target = sources.find((s) => s.id === Number(bulkSource));
    setBulkPending(action);
    try {
      const res = await bulkPaychequesAction({
        action,
        ids,
        source_id: action === 'reassign' ? (target?.id ?? null) : null,
      });
      if (!res.success) {
        errorToast(res.error, Boolean(res.sessionExpired));
        return;
      }
      const n = res.data?.affected_count ?? ids.length;
      const stale = res.data?.splits_stale_count ?? 0;
      if (action === 'delete') {
        toast(`Deleted ${plural(n, 'paycheque')}`);
      } else {
        toast(
          `Moved ${plural(n, 'paycheque')} to ${target?.name ?? 'the new source'}` +
            (stale > 0
              ? `. ${plural(stale, 'paycheque')} kept ${stale === 1 ? 'its' : 'their'} split because transfers were already marked moved.`
              : '')
        );
      }
      setSelected(new Set());
      setBulkSource('');
      setConfirmBulkDelete(false);
    } catch (err) {
      errorToast(err instanceof Error ? err.message : 'Bulk update failed. Try again.');
    } finally {
      setBulkPending('');
    }
  }

  // Month groups stay intact so monthly totals hold; the sort applies within each month.
  const sortedRows = useMemo(() => {
    const [key, dirName] = fSort.split('_');
    const dir = dirName === 'asc' ? 1 : -1;
    const monthDir = key === 'date' ? dir : -1;
    return [...filteredRows].sort((a, b) => {
      const byMonth = a.paid_on.slice(0, 7).localeCompare(b.paid_on.slice(0, 7)) * monthDir;
      if (byMonth) return byMonth;
      if (key === 'amount') return (a.amount_cents - b.amount_cents) * dir;
      if (key === 'source') {
        return srcById(a.source_id).name.localeCompare(srcById(b.source_id).name) * dir;
      }
      return (a.paid_on.localeCompare(b.paid_on) || a.id - b.id) * dir;
    });
  }, [filteredRows, fSort, srcById]);

  function toggleSort(key: 'date' | 'amount' | 'source') {
    setFSort((cur) => {
      if (!cur.startsWith(`${key}_`)) return DEFAULT_DIR[key];
      return (cur.endsWith('_asc') ? `${key}_desc` : `${key}_asc`) as LedgerSort;
    });
  }

  function ariaSort(key: string): 'ascending' | 'descending' | 'none' {
    if (!fSort.startsWith(`${key}_`)) return 'none';
    return fSort.endsWith('_asc') ? 'ascending' : 'descending';
  }

  function sortGlyph(key: string): string {
    if (!fSort.startsWith(`${key}_`)) return '';
    return fSort.endsWith('_asc') ? ' ↑' : ' ↓';
  }

  const monthGroups = useMemo(() => {
    const g = new Map<string, Paycheque[]>();
    sortedRows.forEach((p) => {
      const k = p.paid_on.slice(0, 7);
      const list = g.get(k);
      if (list) list.push(p);
      else g.set(k, [p]);
    });
    return [...g];
  }, [sortedRows]);

  const isFiltered = Boolean((fYear && fYear !== 'all') || fMonth || fSource || fSearch.trim());
  const exportParams = new URLSearchParams();
  if (fYear && fYear !== 'all') exportParams.set('year', fYear);
  if (fMonth) exportParams.set('month', fMonth);
  if (fSource) exportParams.set('source_id', fSource);
  if (fSearch.trim()) exportParams.set('q', fSearch.trim());
  const exportQuery = exportParams.toString();
  const exportHref = exportQuery ? `/api/export.csv?${exportQuery}` : '/api/export.csv';

  const yearOptions = useMemo(
    () => [
      { value: 'all', label: 'All years' },
      ...years.map((y) => ({ value: String(y), label: String(y) })),
    ],
    [years]
  );

  const sourceOptions = useMemo(
    () => [
      { value: '', label: 'All sources' },
      ...sources.map((s) => ({ value: String(s.id), label: s.name })),
    ],
    [sources]
  );

  const clearFilters = () => {
    setFYear('all');
    setFMonth('');
    setFSource('');
    setFSearch('');
  };

  async function copyCents(key: string, cents: number, label: string) {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    const ok = await copyTextToClipboard((cents / 100).toFixed(2));
    const msg = ok ? `Copied ${label}` : 'Copy failed';
    const uniqueMsg = msg === lastCopyAnnouncementRef.current ? `${msg}\u00A0` : msg;
    lastCopyAnnouncementRef.current = uniqueMsg;
    setCopyAnnouncement(uniqueMsg);

    if (ok) {
      setCopiedKey(key);
      copyTimerRef.current = setTimeout(() => {
        setCopiedKey((cur) => (cur === key ? null : cur));
        setCopyAnnouncement('');
      }, 1600);
    } else {
      toast('Could not copy to clipboard');
      copyTimerRef.current = setTimeout(() => setCopyAnnouncement(''), 1600);
    }
  }

  return (
    <section>
      <PageHeader
        title="Paycheques"
        subtitle={`Every deposit grouped by month · ${plural(filteredRows.length, 'paycheque')}`}
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              icon={<ArrowUpTrayIcon className="size-4" aria-hidden="true" />}
              label="Import"
              onClick={openImportDialog}
            />
            <ExportButton
              href={exportHref}
              label={isFiltered ? `Export (${filteredRows.length})` : 'Export'}
            />
            <Button
              variant="primary"
              icon={<PlusIcon className="size-4" aria-hidden="true" />}
              endContent={
                <kbd
                  aria-hidden="true"
                  className="hidden [@media(pointer:fine)]:inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono leading-none rounded border border-current/25 opacity-80"
                >
                  N
                </kbd>
              }
              label="Add paycheque"
              onClick={() => openPaychequeDialog()}
            />
          </>
        }
      />

      <Card padding={4}>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-4 xl:col-span-2">
            <Selector
              label="Year"
              htmlName="year"
              options={yearOptions}
              value={fYear}
              onChange={(val) => setFYear(val ?? 'all')}
              width="100%"
            />
          </div>
          <div className="sm:col-span-4 xl:col-span-2">
            <Selector
              label="Month"
              htmlName="month"
              options={MONTH_OPTIONS}
              value={fMonth}
              onChange={(val) => setFMonth(val ?? '')}
              width="100%"
            />
          </div>
          <div className="sm:col-span-4 xl:col-span-3">
            <Selector
              label="Source"
              htmlName="source"
              options={sourceOptions}
              value={fSource}
              onChange={(val) => setFSource(val ?? '')}
              width="100%"
            />
          </div>
          <div
            className={
              isFiltered
                ? 'sm:col-span-8 md:col-span-9 xl:col-span-3'
                : 'sm:col-span-12 xl:col-span-5'
            }
          >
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
              placeholder="Note, source, or amount…"
              width="100%"
            />
          </div>
          {isFiltered ? (
            <div className="sm:col-span-4 md:col-span-3 xl:col-span-2 flex sm:justify-end">
              <Button
                variant="ghost"
                icon={<XMarkIcon className="size-4" aria-hidden="true" />}
                label="Clear filters"
                onClick={clearFilters}
              />
            </div>
          ) : null}
        </div>
      </Card>

      <span className="sr-only" role="status" aria-live="polite">
        {copyAnnouncement}
      </span>

      <div className="mt-4">
        <Card padding={0}>
          {monthGroups.length ? (
            <>
              <div className="md:hidden">
                <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
                  <CheckboxInput
                    label={allVisibleSelected ? 'Clear selection' : 'Select all shown'}
                    value={allVisibleSelected ? true : selectedCount > 0 ? 'indeterminate' : false}
                    onChange={(checked) =>
                      setSelected(checked ? new Set(filteredRows.map((p) => p.id)) : new Set())
                    }
                  />
                  <div className="w-[168px] shrink-0">
                    <Selector
                      size="sm"
                      width="100%"
                      label="Sort paycheques"
                      isLabelHidden
                      options={SORT_OPTIONS}
                      value={fSort}
                      onChange={(val) => setFSort(toSort(val ?? undefined))}
                    />
                  </div>
                </div>

                {monthGroups.map(([ym, ps]) => (
                  <div key={ym}>
                    <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[var(--surface-2)] border-y border-[var(--border-subtle)]">
                      <span className="text-[14px] font-medium text-[var(--text-primary)]">
                        {monthLabel(ym)}{' '}
                        <span className="text-[var(--text-muted)] font-normal">
                          · {plural(ps.length, 'paycheque')}
                        </span>
                      </span>
                      <span className="num inline-block text-[15px] font-semibold leading-tight tracking-[-0.01em] text-[var(--accent-text)] border-b-2 border-[var(--accent-text)]/65 pb-0.5">
                        {fmt(sumCents(ps))}
                      </span>
                    </div>

                    <ul className="list-none m-0 p-0 divide-y divide-[var(--border-subtle)]">
                      {ps.map((p) => {
                        const s = srcById(p.source_id);
                        const b = computePaychequeBreakdown(p, 'id' in s ? s : undefined);
                        const hasSnapshots = Boolean(p.splits && p.splits.length > 0);
                        const canShowSplit =
                          hasSnapshots || hasActiveAllocations || b.contractorTaxReserveCents > 0;
                        return (
                          <li
                            key={p.id}
                            className={`px-4 py-3.5 ${
                              selected.has(p.id) ? 'bg-[var(--accent-soft)]' : ''
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="pt-0.5">
                                <CheckboxInput
                                  label={`Select ${s.name} paycheque on ${dateLabel(p.paid_on)} for ${fmt(p.amount_cents)}`}
                                  isLabelHidden
                                  value={selected.has(p.id)}
                                  onChange={(checked) => toggleSelected(p.id, checked)}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    {'id' in s ? (
                                      <Link
                                        href={withYearQuery(`/sources/${s.id}`, fYear)}
                                        className="payday-link inline-flex items-center gap-2 font-medium max-w-full"
                                      >
                                        <span
                                          className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
                                          style={{ '--c': s.color } as CSSProperties}
                                        />
                                        <span className="truncate">{s.name}</span>
                                      </Link>
                                    ) : (
                                      <span className="inline-flex items-center gap-2 font-medium max-w-full">
                                        <span
                                          className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
                                          style={{ '--c': s.color } as CSSProperties}
                                        />
                                        <span className="truncate">{s.name}</span>
                                      </span>
                                    )}
                                    <div className="text-[13px] text-[var(--text-muted)] mt-0.5">
                                      {dateLabel(p.paid_on, {
                                        weekday: 'short',
                                        month: 'short',
                                        day: 'numeric',
                                      })}
                                      {p.hours ? ` · ${p.hours} h` : ''}
                                    </div>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <div className="num text-[16px] font-semibold text-[var(--text-primary)]">
                                      {fmt(p.amount_cents)}
                                    </div>
                                    {b.hasGrossBreakdown ? (
                                      <div className="num text-[12px] text-[var(--text-muted)] mt-0.5">
                                        Gross {fmt(b.effectiveGrossCents)} · -
                                        {((10000 - b.netRetentionBps) / 100).toFixed(1)}%
                                      </div>
                                    ) : null}
                                  </div>
                                </div>

                                {p.note ? (
                                  <p className="text-[13px] text-[var(--text-muted)] mt-1.5 mb-0 break-words">
                                    {p.note}
                                  </p>
                                ) : null}

                                {b.contractorTaxReserveCents > 0 ? (
                                  <div className="mt-2">
                                    <Badge
                                      variant="warning"
                                      label={`Reserve ${fmt(b.contractorTaxReserveCents)}`}
                                    />
                                  </div>
                                ) : null}

                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openPaychequeDialog(p)}
                                    className="inline-flex items-center justify-center min-h-[44px] px-3.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-1)] text-[14px] font-medium text-[var(--text-primary)] active:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2"
                                    aria-label={`Edit ${s.name} paycheque on ${dateLabel(p.paid_on)} for ${fmt(p.amount_cents)}`}
                                  >
                                    Edit
                                  </button>
                                  {canShowSplit ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedSplitId((prev) => (prev === p.id ? null : p.id))
                                      }
                                      aria-expanded={expandedSplitId === p.id}
                                      aria-label={`${expandedSplitId === p.id ? 'Hide' : 'Show'} split for ${fmt(p.amount_cents)}`}
                                      className={`inline-flex items-center justify-center min-h-[44px] px-3.5 rounded-[8px] border text-[14px] font-medium focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 ${
                                        expandedSplitId === p.id
                                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                                          : 'border-[var(--border-subtle)] bg-[var(--surface-1)] text-[var(--text-primary)] active:bg-[var(--surface-2)]'
                                      }`}
                                    >
                                      {expandedSplitId === p.id ? 'Hide split' : 'Split'}
                                    </button>
                                  ) : null}
                                </div>

                                {canShowSplit && expandedSplitId === p.id ? (
                                  <div className="mt-2">
                                    <PaychequeSplitBreakdown
                                      paycheque={p}
                                      breakdown={b}
                                      allocations={allocations}
                                      copiedKey={copiedKey}
                                      onCopy={copyCents}
                                    />
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}

                <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--surface-2)]/60 font-semibold text-[14px]">
                  <span>{plural(filteredRows.length, 'paycheque')}</span>
                  <span className="num">{fmt(sumCents(filteredRows))}</span>
                </div>
              </div>

              <div
                tabIndex={0}
                role="region"
                aria-label="Paycheques grouped by month"
                className="hidden md:block overflow-x-auto payday-scroll"
              >
                <table className="payday-table">
                  <caption className="sr-only">Paycheques grouped by month</caption>
                  <thead>
                    <tr>
                      <th scope="col" className="w-10">
                        <CheckboxInput
                          label={allVisibleSelected ? 'Clear selection' : 'Select all shown paycheques'}
                          isLabelHidden
                          value={
                            allVisibleSelected ? true : selectedCount > 0 ? 'indeterminate' : false
                          }
                          onChange={(checked) =>
                            setSelected(
                              checked ? new Set(filteredRows.map((p) => p.id)) : new Set()
                            )
                          }
                        />
                      </th>
                      <th scope="col" aria-sort={ariaSort('date')}>
                        <button
                          type="button"
                          onClick={() => toggleSort('date')}
                          className="inline-flex items-center gap-1 font-inherit text-inherit hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 rounded-[4px]"
                        >
                          Date<span aria-hidden="true">{sortGlyph('date')}</span>
                        </button>
                      </th>
                      <th scope="col" aria-sort={ariaSort('source')}>
                        <button
                          type="button"
                          onClick={() => toggleSort('source')}
                          className="inline-flex items-center gap-1 font-inherit text-inherit hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 rounded-[4px]"
                        >
                          Source<span aria-hidden="true">{sortGlyph('source')}</span>
                        </button>
                      </th>
                      <th scope="col">Note</th>
                      <th scope="col" className="text-right whitespace-nowrap">
                        Hours
                      </th>
                      <th scope="col" className="text-right whitespace-nowrap" aria-sort={ariaSort('amount')}>
                        <button
                          type="button"
                          onClick={() => toggleSort('amount')}
                          className="inline-flex items-center justify-end gap-1 font-inherit text-inherit hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 rounded-[4px]"
                        >
                          Amount<span aria-hidden="true">{sortGlyph('amount')}</span>
                        </button>
                      </th>
                    </tr>
                  </thead>
                  {monthGroups.map(([ym, ps]) => (
                    <tbody key={ym}>
                      <tr className="[&>*]:bg-[var(--surface-2)] [&>*]:font-medium [&>*]:border-b-0">
                        <th scope="rowgroup" colSpan={5} className="align-middle">
                          {monthLabel(ym)}{' '}
                          <span className="text-[var(--text-muted)] font-normal">
                            · {plural(ps.length, 'paycheque')}
                          </span>
                        </th>
                        <td className="num text-right align-middle">
                          <span className="num inline-block text-[15px] font-semibold leading-tight tracking-[-0.01em] text-[var(--accent-text)] border-b-2 border-[var(--accent-text)]/65 pb-0.5">
                            {fmt(sumCents(ps))}
                          </span>
                        </td>
                      </tr>
                      {ps.map((p) => {
                        const s = srcById(p.source_id);
                        const b = computePaychequeBreakdown(p, 'id' in s ? s : undefined);
                        const hasSnapshots = Boolean(p.splits && p.splits.length > 0);
                        const canShowSplit =
                          hasSnapshots || hasActiveAllocations || b.contractorTaxReserveCents > 0;
                        return (
                          <tr
                            key={p.id}
                            className={`transition-colors duration-150 hover:bg-[var(--surface-2)]/60 ${
                              selected.has(p.id) ? 'bg-[var(--accent-soft)]' : ''
                            }`}
                          >
                            <td>
                              <CheckboxInput
                                label={`Select ${s.name} paycheque on ${dateLabel(p.paid_on)} for ${fmt(p.amount_cents)}`}
                                isLabelHidden
                                value={selected.has(p.id)}
                                onChange={(checked) => toggleSelected(p.id, checked)}
                              />
                            </td>
                            <td className="whitespace-nowrap">
                              <button
                                className="payday-link"
                                type="button"
                                onClick={() => openPaychequeDialog(p)}
                                aria-label={`Edit ${s.name} paycheque on ${dateLabel(p.paid_on)} for ${fmt(p.amount_cents)}`}
                              >
                                {dateLabel(p.paid_on, {
                                  weekday: 'short',
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </button>
                            </td>
                            <td>
                              {'id' in s ? (
                                <Link
                                  href={withYearQuery(`/sources/${s.id}`, fYear)}
                                  className="payday-link inline-flex items-center gap-2 whitespace-nowrap"
                                >
                                  <span
                                    className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
                                    style={{ '--c': s.color } as CSSProperties}
                                  />
                                  {s.name}
                                </Link>
                              ) : (
                                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                                  <span
                                    className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
                                    style={{ '--c': s.color } as CSSProperties}
                                  />
                                  {s.name}
                                </span>
                              )}
                            </td>
                            <td className="text-[var(--text-muted)]">{p.note}</td>
                            <td className="num text-right text-[var(--text-muted)]">
                              {p.hours ? `${p.hours} h` : ''}
                            </td>
                            <td className="num text-right">
                              {canShowSplit ? (
                                <button
                                  type="button"
                                  className={`payday-link num inline-flex items-center justify-end focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 focus-visible:rounded-[4px] ${expandedSplitId === p.id
                                      ? '!text-[var(--accent-text)]'
                                      : 'hover:!text-[var(--accent-text)]'
                                    }`}
                                  aria-expanded={expandedSplitId === p.id}
                                  aria-label={`${expandedSplitId === p.id ? 'Hide' : 'Show'} split for ${fmt(p.amount_cents)}`}
                                  title={expandedSplitId === p.id ? 'Hide split' : 'Show split'}
                                  onClick={() =>
                                    setExpandedSplitId((prev) => (prev === p.id ? null : p.id))
                                  }
                                >
                                  {fmt(p.amount_cents)}
                                </button>
                              ) : (
                                <span className="font-medium">{fmt(p.amount_cents)}</span>
                              )}
                              {b.hasGrossBreakdown ? (
                                <span className="block text-[12px] text-[var(--text-muted)] num mt-0.5">
                                  Gross {fmt(b.effectiveGrossCents)} · -
                                  {((10000 - b.netRetentionBps) / 100).toFixed(1)}% withheld
                                </span>
                              ) : null}
                              {b.contractorTaxReserveCents > 0 ? (
                                <div className="mt-1 flex justify-end">
                                  <Badge
                                    variant="warning"
                                    label={`Reserve ${fmt(b.contractorTaxReserveCents)}`}
                                  />
                                </div>
                              ) : null}
                              {canShowSplit && expandedSplitId === p.id ? (
                                <PaychequeSplitBreakdown
                                  paycheque={p}
                                  breakdown={b}
                                  allocations={allocations}
                                  copiedKey={copiedKey}
                                  onCopy={copyCents}
                                />
                              ) : null}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  ))}
                  <tfoot>
                    <tr>
                      <th colSpan={5}>{plural(filteredRows.length, 'paycheque')}</th>
                      <td className="num text-right">{fmt(sumCents(filteredRows))}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          ) : (
            <div className="p-8">
              <EmptyState
                title={paycheques.length === 0 ? 'No paycheques recorded yet' : 'No matching paycheques'}
                description={
                  isFiltered
                    ? 'Try adjusting or clearing your year, month, source, or search filters.'
                    : 'Add your first paycheque or import a spreadsheet, PDF, or cheque photo.'
                }
                actions={
                  isFiltered ? (
                    <Button
                      variant="secondary"
                      icon={<XMarkIcon className="size-4" aria-hidden="true" />}
                      label="Clear filters"
                      onClick={clearFilters}
                    />
                  ) : (
                    <Button
                      variant="primary"
                      label="Add paycheque"
                      onClick={() => openPaychequeDialog()}
                    />
                  )
                }
              />
            </div>
          )}
        </Card>
      </div>

      <AnimatePresence>
        {selectedCount > 0 ? (
          <motion.div
            key="bulk-actions-bar"
            role="region"
            aria-label="Bulk actions"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="sticky bottom-3 z-20 mt-3 flex flex-wrap items-center gap-2 rounded-[var(--radius-container,12px)] border border-[var(--border)] bg-[var(--surface-popover)] p-3 shadow-lg pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          >
          <Text type="label" weight="semibold" hasTabularNumbers>
            {plural(selectedCount, 'paycheque')} selected
          </Text>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            label="Clear"
            isDisabled={Boolean(bulkPending)}
            onClick={() => setSelected(new Set())}
          />
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <div className="min-w-[190px]">
              <Selector
                size="sm"
                width="100%"
                label="Move to source"
                isLabelHidden
                placeholder="Move to source…"
                options={sources
                  .filter((s) => !s.archived)
                  .map((s) => ({ value: String(s.id), label: s.name }))}
                hasClear
                value={bulkSource || null}
                onChange={(val) => setBulkSource(val ?? '')}
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              label="Reassign source"
              isLoading={bulkPending === 'reassign'}
              isDisabled={!bulkSource || Boolean(bulkPending)}
              onClick={() => void runBulk('reassign')}
            />
            <Button
              type="button"
              size="sm"
              variant="destructive"
              label="Delete selected"
              isDisabled={Boolean(bulkPending)}
              onClick={() => setConfirmBulkDelete(true)}
            />
          </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AlertDialog
        isOpen={confirmBulkDelete}
        onOpenChange={(open) => {
          if (!open && !bulkPending) setConfirmBulkDelete(false);
        }}
        title={`Delete ${plural(selectedCount, 'paycheque')}?`}
        description="This removes them and their splits for good. It can't be undone."
        cancelLabel="Cancel"
        actionLabel={bulkPending === 'delete' ? 'Deleting…' : 'Delete'}
        actionVariant="destructive"
        isActionLoading={bulkPending === 'delete'}
        onAction={() => void runBulk('delete')}
      />
    </section>
  );
}
