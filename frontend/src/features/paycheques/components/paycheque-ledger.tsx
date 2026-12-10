'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { PlusIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { PageHeader } from '@/components/layout/page-header';
import { useDialogs } from '@/components/ui/dialog-provider';
import { ExportButton } from '@/components/ui/export-button';
import { allocateCentsLargestRemainder, type AllocationRule } from '@/lib/allocation-engine';
import { computePaychequeBreakdown } from '@/lib/tax-intelligence';
import {
  copyTextToClipboard,
  dateLabel,
  fmt,
  matchesPaychequeSearch,
  monthLabel,
  pad,
  plural,
  sumCents,
} from '@/lib/utils';
import { ImportDialog } from './import-dialog';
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
  const [fYear, setFYear] = useState(() => normalizeYearFilter(initialFilters?.year));
  const [fMonth, setFMonth] = useState(() => normalizeMonthFilter(initialFilters?.month));
  const [fSource, setFSource] = useState(initialFilters?.source || '');
  const [fSearch, setFSearch] = useState(initialFilters?.q || '');
  const [expandedSplitId, setExpandedSplitId] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copyAnnouncement, setCopyAnnouncement] = useState('');
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastCopyAnnouncementRef = useRef('');
  const { openPaychequeDialog, toast } = useDialogs();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setFYear(normalizeYearFilter(initialFilters?.year));
    setFMonth(normalizeMonthFilter(initialFilters?.month));
    setFSource(initialFilters?.source || '');
    setFSearch(initialFilters?.q || '');
  }, [initialFilters?.year, initialFilters?.month, initialFilters?.source, initialFilters?.q]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (fYear) params.set('year', fYear);
    if (fMonth) params.set('month', fMonth);
    if (fSource) params.set('source', fSource);
    if (fSearch.trim()) params.set('q', fSearch.trim());
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [fYear, fMonth, fSource, fSearch]);

  const hasActiveAllocations = useMemo(
    () => allocations.some((r) => Boolean(r.active) && r.weight_bps > 0),
    [allocations]
  );

  const srcById = useMemo(() => {
    const map = new Map(sources.map((s) => [s.id, s]));
    return (id: number) => map.get(id) || { name: 'Unknown', color: '#94a3b8' };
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

  const monthGroups = useMemo(() => {
    const g = new Map<string, Paycheque[]>();
    filteredRows.forEach((p) => {
      const k = p.paid_on.slice(0, 7);
      const list = g.get(k);
      if (list) list.push(p);
      else g.set(k, [p]);
    });
    return [...g];
  }, [filteredRows]);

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
            <ImportDialog sources={sources} />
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
            <div
              tabIndex={0}
              role="region"
              aria-label="Paycheques grouped by month"
              className="overflow-x-auto payday-scroll"
            >
              <table className="payday-table">
                <caption className="sr-only">Paycheques grouped by month</caption>
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Source</th>
                    <th scope="col">Note</th>
                    <th scope="col" className="text-right whitespace-nowrap">
                      Hours
                    </th>
                    <th scope="col" className="text-right whitespace-nowrap">
                      Amount
                    </th>
                  </tr>
                </thead>
                {monthGroups.map(([ym, ps]) => (
                  <tbody key={ym}>
                    <tr className="[&>*]:bg-[var(--color-background-muted)] [&>*]:font-medium [&>*]:border-b-0">
                      <th scope="rowgroup" colSpan={4} className="align-middle">
                        {monthLabel(ym)}{' '}
                        <span className="text-[var(--color-text-secondary)] font-normal">
                          · {plural(ps.length, 'paycheque')}
                        </span>
                      </th>
                      <td className="num text-right align-middle">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-[8px] bg-[var(--color-accent-soft)] text-[var(--color-text-accent)] text-[17px] font-semibold leading-tight tracking-[-0.01em]">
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
                          className="transition-colors duration-150 hover:bg-[var(--color-background-muted)]/60"
                        >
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
                            <span className="inline-flex items-center gap-2 whitespace-nowrap">
                              <span
                                className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
                                style={{ '--c': s.color } as CSSProperties}
                              />
                              {s.name}
                            </span>
                          </td>
                          <td className="text-[var(--color-text-secondary)]">{p.note}</td>
                          <td className="num text-right text-[var(--color-text-secondary)]">
                            {p.hours ? `${p.hours} h` : ''}
                          </td>
                          <td className="num text-right">
                            {canShowSplit ? (
                              <button
                                type="button"
                                className={`payday-link num inline-flex items-center justify-end focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] focus-visible:outline-offset-2 focus-visible:rounded-[4px] ${expandedSplitId === p.id
                                    ? '!text-[var(--color-text-accent)]'
                                    : 'hover:!text-[var(--color-text-accent)]'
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
                              <span className="block text-[12px] text-[var(--color-text-secondary)] num mt-0.5">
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
                              <div className="mt-2 grid gap-1.5 text-[12px] text-right">
                                {hasSnapshots ? (
                                  p.splits!.map((sp) => {
                                    const key = `${p.id}:sp:${sp.id}`;
                                    const isReserve = sp.kind === 'tax_reserve';
                                    return (
                                      <span
                                        key={sp.id}
                                        className="inline-flex items-center justify-end gap-2 text-[var(--color-text-secondary)]"
                                      >
                                        <span>
                                          {!isReserve ? (
                                            <span
                                              className="size-[7px] rounded-full bg-(--c) shrink-0 inline-block mr-1"
                                              style={{ '--c': sp.color } as CSSProperties}
                                            />
                                          ) : null}
                                          {sp.label}:{' '}
                                          <strong className="num font-semibold text-[var(--color-text-primary)]">
                                            {fmt(sp.amount_cents)}
                                          </strong>
                                        </span>
                                        {sp.completed_at ? (
                                          <Badge variant="success" label="Moved" />
                                        ) : null}
                                        <Button
                                          type="button"
                                          size="sm"
                                          variant="ghost"
                                          label={copiedKey === key ? 'Copied' : 'Copy'}
                                          aria-label={`Copy ${sp.label} amount ${fmt(sp.amount_cents)}`}
                                          onClick={() =>
                                            void copyCents(key, sp.amount_cents, sp.label)
                                          }
                                        />
                                      </span>
                                    );
                                  })
                                ) : (
                                  <>
                                    {b.contractorTaxReserveCents > 0 ? (
                                      <span className="inline-flex items-center justify-end gap-2 text-[var(--color-text-secondary)]">
                                        <span>
                                          Tax reserve:{' '}
                                          <strong className="num font-semibold text-[var(--color-text-primary)]">
                                            {fmt(b.contractorTaxReserveCents)}
                                          </strong>
                                        </span>
                                        <Button
                                          type="button"
                                          size="sm"
                                          variant="ghost"
                                          label={copiedKey === `${p.id}:reserve` ? 'Copied' : 'Copy'}
                                          aria-label={`Copy Tax reserve amount ${fmt(b.contractorTaxReserveCents)}`}
                                          onClick={() =>
                                            void copyCents(
                                              `${p.id}:reserve`,
                                              b.contractorTaxReserveCents,
                                              'Tax reserve'
                                            )
                                          }
                                        />
                                      </span>
                                    ) : null}
                                    {allocateCentsLargestRemainder(
                                      b.trueSpendableNetCents,
                                      allocations,
                                      b.contractorTaxReserveCents
                                    ).buckets.map((bucket) => {
                                      const key = `${p.id}:${bucket.rule_id}`;
                                      return (
                                        <span
                                          key={bucket.rule_id}
                                          className="inline-flex items-center justify-end gap-2 text-[var(--color-text-secondary)]"
                                        >
                                          <span>
                                            <span
                                              className="size-[7px] rounded-full bg-(--c) shrink-0 inline-block mr-1"
                                              style={{ '--c': bucket.color } as CSSProperties}
                                            />
                                            {bucket.name}:{' '}
                                            <strong className="num font-semibold text-[var(--color-text-primary)]">
                                              {fmt(bucket.allocated_cents)}
                                            </strong>
                                          </span>
                                          <Button
                                            type="button"
                                            size="sm"
                                            variant="ghost"
                                            label={copiedKey === key ? 'Copied' : 'Copy'}
                                            aria-label={`Copy ${bucket.name} amount ${fmt(bucket.allocated_cents)}`}
                                            onClick={() =>
                                              void copyCents(key, bucket.allocated_cents, bucket.name)
                                            }
                                          />
                                        </span>
                                      );
                                    })}
                                    <span className="text-[11px] text-[var(--color-text-secondary)]">
                                      Estimated with current rules
                                    </span>
                                  </>
                                )}
                              </div>
                            ) : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                ))}
                <tfoot>
                  <tr>
                    <th colSpan={4}>{plural(filteredRows.length, 'paycheque')}</th>
                    <td className="num text-right">{fmt(sumCents(filteredRows))}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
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
    </section>
  );
}
