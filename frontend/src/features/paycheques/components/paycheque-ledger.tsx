'use client';

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { DocumentTextIcon, PlusIcon } from '@heroicons/react/24/outline';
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
import { dateLabel, fmt, monthLabel, plural, sumCents } from '@/lib/utils';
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

function normalizeYearFilter(year?: string): string {
  return !year || year === 'all' ? '' : year;
}

export function PaychequeLedger({
  sources,
  paycheques,
  allocations = [],
  years,
  initialFilters,
}: PaychequeLedgerProps) {
  const [fYear, setFYear] = useState(() => normalizeYearFilter(initialFilters?.year));
  const [fSource, setFSource] = useState(initialFilters?.source || '');
  const [fSearch, setFSearch] = useState(initialFilters?.q || '');
  const [expandedSplitId, setExpandedSplitId] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { openPaychequeDialog, toast } = useDialogs();

  useEffect(() => {
    setFYear(normalizeYearFilter(initialFilters?.year));
    setFSource(initialFilters?.source || '');
    setFSearch(initialFilters?.q || '');
  }, [initialFilters?.year, initialFilters?.source, initialFilters?.q]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (fYear) params.set('year', fYear);
    if (fSource) params.set('source', fSource);
    if (fSearch.trim()) params.set('q', fSearch.trim());
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [fYear, fSource, fSearch]);

  const hasActiveAllocations = useMemo(
    () => allocations.some((r) => Boolean(r.active) && r.weight_bps > 0),
    [allocations]
  );

  const srcById = useMemo(() => {
    const map = new Map(sources.map((s) => [s.id, s]));
    return (id: number) => map.get(id) || { name: 'Unknown', color: '#94a3b8' };
  }, [sources]);

  const filteredRows = useMemo(() => {
    const q = fSearch.trim().toLowerCase();
    return paycheques.filter(
      (p) =>
        (!fYear || p.paid_on.startsWith(`${fYear}-`)) &&
        (!fSource || p.source_id === +fSource) &&
        (!q ||
          `${srcById(p.source_id).name} ${p.note} ${(p.amount_cents / 100).toFixed(2)} ${
            p.paid_on
          }`
            .toLowerCase()
            .includes(q))
    );
  }, [paycheques, fYear, fSource, fSearch, srcById]);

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

  const isFiltered = Boolean(fYear || fSource || fSearch.trim());
  const exportParams = new URLSearchParams();
  if (fYear) exportParams.set('year', fYear);
  if (fSource) exportParams.set('source_id', fSource);
  if (fSearch.trim()) exportParams.set('q', fSearch.trim());
  const exportQuery = exportParams.toString();
  const exportHref = exportQuery ? `/api/export.csv?${exportQuery}` : '/api/export.csv';

  const yearOptions = useMemo(
    () => [
      { value: '', label: 'All years' },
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
    setFYear('');
    setFSource('');
    setFSearch('');
  };

  async function copyCents(key: string, cents: number) {
    try {
      await navigator.clipboard.writeText((cents / 100).toFixed(2));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1500);
    } catch {
      toast('Could not copy to clipboard');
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
            <Button
              variant="secondary"
              icon={<DocumentTextIcon className="size-4" aria-hidden="true" />}
              label="Import logs"
              href={fYear ? `/paycheques/logs?year=${encodeURIComponent(fYear)}` : '/paycheques/logs'}
            />
            <ExportButton
              href={exportHref}
              label={isFiltered ? `Export (${filteredRows.length})` : 'Export'}
            />
            <Button
              variant="primary"
              icon={<PlusIcon className="size-4" aria-hidden="true" />}
              label="Log paycheque"
              onClick={() => openPaychequeDialog()}
            />
          </>
        }
      />

      <Card padding={4}>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-3 lg:col-span-2">
            <Selector
              label="Year"
              htmlName="year"
              options={yearOptions}
              value={fYear}
              onChange={(val) => setFYear(val ?? '')}
              width="100%"
            />
          </div>
          <div className="sm:col-span-4 lg:col-span-3">
            <Selector
              label="Source"
              htmlName="source"
              options={sourceOptions}
              value={fSource}
              onChange={(val) => setFSource(val ?? '')}
              width="100%"
            />
          </div>
          <div className={isFiltered ? 'sm:col-span-5 lg:col-span-5' : 'sm:col-span-5 lg:col-span-7'}>
            <TextInput
              type="search"
              label="Search"
              htmlName="q"
              startIcon="search"
              hasClear
              autoComplete="off"
              value={fSearch}
              onChange={setFSearch}
              placeholder="Note, source, or amount…"
              width="100%"
            />
          </div>
          {isFiltered ? (
            <div className="sm:col-span-12 lg:col-span-2 flex lg:justify-end">
              <Button variant="ghost" label="Clear filters" onClick={clearFilters} />
            </div>
          ) : null}
        </div>
      </Card>

      <div className="mt-4">
        <Card padding={0}>
          {monthGroups.length ? (
            <div className="overflow-x-auto payday-scroll">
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
                      <th scope="rowgroup" colSpan={4}>
                        {monthLabel(ym)}{' '}
                        <span className="text-[var(--color-text-secondary)] font-normal">
                          · {plural(ps.length, 'paycheque')}
                        </span>
                      </th>
                      <td className="num text-right">{fmt(sumCents(ps))}</td>
                    </tr>
                    {ps.map((p) => {
                      const s = srcById(p.source_id);
                      const b = computePaychequeBreakdown(p, 'id' in s ? s : undefined);
                      const canShowSplit = hasActiveAllocations || b.contractorTaxReserveCents > 0;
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
                            <div className="flex items-center justify-end gap-2">
                              {canShowSplit ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  label={expandedSplitId === p.id ? 'Hide split' : 'Split'}
                                  onClick={() =>
                                    setExpandedSplitId((prev) => (prev === p.id ? null : p.id))
                                  }
                                />
                              ) : null}
                              <span className="font-medium">{fmt(p.amount_cents)}</span>
                            </div>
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
                                      onClick={() =>
                                        void copyCents(
                                          `${p.id}:reserve`,
                                          b.contractorTaxReserveCents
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
                                        onClick={() => void copyCents(key, bucket.allocated_cents)}
                                      />
                                    </span>
                                  );
                                })}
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
                    ? 'Try adjusting or clearing your year, source, or search filters.'
                    : 'Log your first paycheque or import a spreadsheet, PDF, or cheque photo.'
                }
                actions={
                  isFiltered ? (
                    <Button variant="secondary" label="Clear filters" onClick={clearFilters} />
                  ) : (
                    <Button
                      variant="primary"
                      label="Log paycheque"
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
