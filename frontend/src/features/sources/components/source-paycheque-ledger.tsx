'use client';

import { useMemo, useRef, useState } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useDialogs } from '@/components/ui/dialog-provider';
import { PaychequeSplitBreakdown } from '@/features/paycheques/components/paycheque-split-breakdown';
import { rulesForSource, type AllocationRule } from '@/lib/allocation-engine';
import { computePaychequeBreakdown } from '@/lib/tax-intelligence';
import {
  copyTextToClipboard,
  dateLabel,
  matchesPaychequeSearch,
  monthLabel,
  plural,
  sumCents,
} from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import type { Paycheque, Source } from '@/types/payday';

interface SourcePaychequeLedgerProps {
  source: Source;
  srcPs: Paycheque[];
  allocations?: AllocationRule[];
  srcAvg: number;
  srcIsAll: boolean;
  srcYear: 'all' | number;
  initialSearch?: string;
}

export function SourcePaychequeLedger({
  source,
  srcPs,
  allocations = [],
  srcAvg,
  srcIsAll,
  srcYear,
  initialSearch = '',
}: SourcePaychequeLedgerProps) {
  const { fmt } = useMoney();
  const [srcSearch, setSrcSearch] = useState(initialSearch);
  const [expandedSplitId, setExpandedSplitId] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { openPaychequeDialog, toast } = useDialogs();
  const hasActiveAllocations = useMemo(
    () =>
      rulesForSource(allocations, source.id).some(
        (r) => Boolean(r.active) && ((r.weight_bps ?? 0) > 0 || (r.fixed_cents ?? 0) > 0)
      ),
    [allocations, source.id]
  );

  async function copyCents(key: string, cents: number) {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    const ok = await copyTextToClipboard((cents / 100).toFixed(2));
    if (ok) {
      setCopiedKey(key);
      copyTimerRef.current = setTimeout(() => {
        setCopiedKey((cur) => (cur === key ? null : cur));
      }, 1600);
    } else {
      toast('Could not copy to clipboard');
    }
  }

  const srcFilteredRows = useMemo(() => {
    const trimmed = srcSearch.trim();
    if (!trimmed) return srcPs;
    const q = trimmed.toLowerCase();
    return srcPs.filter(
      (p) =>
        matchesPaychequeSearch(p, source.name, trimmed) ||
        dateLabel(p.paid_on).toLowerCase().includes(q)
    );
  }, [srcPs, srcSearch, source.name]);

  const srcMonthGroups = useMemo(() => {
    const g = new Map<string, Paycheque[]>();
    srcFilteredRows.forEach((p) => {
      const k = p.paid_on.slice(0, 7);
      const list = g.get(k);
      if (list) list.push(p);
      else g.set(k, [p]);
    });
    return [...g];
  }, [srcFilteredRows]);

  const totalHours = srcFilteredRows.reduce((t, p) => t + (p.hours || 0), 0);

  return (
    <div className="mt-4">
      <Card padding={0}>
        <div className="flex items-center justify-between gap-4 flex-wrap p-5 border-b border-[var(--border-subtle)]">
          <div>
            <Heading level={3} accessibilityLevel={2} weight="semibold">
              Paycheques from {source.name}
            </Heading>
            <Text as="p" type="supporting" color="secondary">
              {plural(srcFilteredRows.length, 'paycheque')} in {srcIsAll ? 'all years' : srcYear} ·
              click any date to edit
            </Text>
          </div>
          <div className="w-full sm:w-[280px]">
            <TextInput
              type="search"
              label={`Search ${source.name} paycheques`}
              isLabelHidden
              startIcon="search"
              hasClear
              htmlName="q"
              autoComplete="off"
              enterKeyHint="search"
              hasAutoCorrect={false}
              hasSpellCheck={false}
              placeholder="Search notes, dates, or amounts…"
              value={srcSearch}
              onChange={setSrcSearch}
              width="100%"
            />
          </div>
        </div>
        <div
          tabIndex={0}
          role="region"
          aria-label={`Paycheques from ${source.name}`}
          className="overflow-x-auto payday-scroll"
        >
          <table className="payday-table">
            <caption className="sr-only">Paycheques from {source.name}</caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Note</th>
                <th scope="col" className="text-right whitespace-nowrap">
                  Hours
                </th>
                <th scope="col" className="text-right whitespace-nowrap">
                  vs. Avg
                </th>
                <th scope="col" className="text-right whitespace-nowrap">
                  Amount
                </th>
              </tr>
            </thead>
            {srcMonthGroups.length ? (
              srcMonthGroups.map(([ym, ps]) => {
                const mHrs = ps.reduce((t, p) => t + (p.hours || 0), 0);
                return (
                  <tbody key={ym}>
                    <tr className="[&>*]:bg-[var(--surface-2)] [&>*]:font-medium [&>*]:border-b-0">
                      <th scope="rowgroup" colSpan={2}>
                        {monthLabel(ym)}{' '}
                        <span className="text-[var(--text-muted)] font-normal">
                          · {plural(ps.length, 'paycheque')}
                        </span>
                      </th>
                      <td className="num text-right text-[var(--text-muted)]">
                        {mHrs ? `${+mHrs.toFixed(2)} h` : ''}
                      </td>
                      <td />
                      <td className="num text-right align-middle">
                        <span className="num inline-block text-[15px] font-semibold leading-tight tracking-[-0.01em] text-[var(--accent-text)] border-b-2 border-[var(--accent-text)]/65 pb-0.5">
                          {fmt(sumCents(ps))}
                        </span>
                      </td>
                    </tr>
                    {ps.map((p) => {
                      const diff = p.amount_cents - srcAvg;
                      const pctDiff = srcAvg ? Math.round((diff / srcAvg) * 100) : 0;
                      const b = computePaychequeBreakdown(p, source);
                      const hasSnapshots = Boolean(p.splits && p.splits.length > 0);
                      const canShowSplit =
                        hasSnapshots || hasActiveAllocations || b.contractorTaxReserveCents > 0;
                      return (
                        <tr
                          key={p.id}
                          className="transition-colors duration-150 hover:bg-[var(--surface-2)]/60"
                        >
                          <td>
                            <button
                              className="payday-link"
                              type="button"
                              aria-label={`Edit ${source.name} paycheque on ${dateLabel(p.paid_on)} for ${fmt(p.amount_cents)}`}
                              onClick={() => openPaychequeDialog(p)}
                            >
                              {dateLabel(p.paid_on, {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </button>
                          </td>
                          <td className="text-[var(--text-muted)]">{p.note || '—'}</td>
                          <td className="num text-right text-[var(--text-muted)]">
                            {p.hours ? (
                              <span>
                                {p.hours} h{' '}
                                <small className="text-[12px] text-[var(--text-muted)] ml-1">
                                  ({fmt(p.amount_cents / p.hours)}/h net
                                  {b.hasGrossBreakdown && b.grossHourlyCents
                                    ? ` · ${fmt(b.grossHourlyCents)}/h gross`
                                    : ''}
                                  )
                                </small>
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="num text-right">
                            {Math.abs(pctDiff) < 1 ? (
                              <Badge label="Avg" />
                            ) : (
                              <Badge
                                variant={diff > 0 ? 'success' : 'error'}
                                label={`${diff > 0 ? '+' : ''}${pctDiff}%`}
                              />
                            )}
                          </td>
                          <td className="num text-right">
                            {canShowSplit ? (
                              <button
                                type="button"
                                className={`payday-link num inline-flex items-center justify-end focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2 focus-visible:rounded-[4px] ${
                                  expandedSplitId === p.id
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
                                onCopy={(key, cents) => copyCents(key, cents)}
                              />
                            ) : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                );
              })
            ) : (
              <tbody>
                <tr>
                  <td
                    colSpan={5}
                    className="text-center text-[var(--text-muted)] py-12 px-4"
                  >
                    No paycheques match this filter.
                  </td>
                </tr>
              </tbody>
            )}
            <tfoot>
              <tr>
                <th colSpan={2}>{plural(srcFilteredRows.length, 'paycheque')}</th>
                <td className="num text-right text-[var(--text-muted)]">
                  {totalHours ? `${+totalHours.toFixed(2)} h` : ''}
                </td>
                <td />
                <td className="num text-right">{fmt(sumCents(srcFilteredRows))}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
    </div>
  );
}
