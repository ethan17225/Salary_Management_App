'use client';

import { useMemo, type CSSProperties } from 'react';
import { useSearchParams } from 'next/navigation';
import { useDialogs } from '@/components/ui/dialog-provider';
import { YearDropdown } from '@/components/ui/year-dropdown';
import {
  computeAggregateTaxSummary,
  computePaychequeBreakdown,
} from '@/lib/tax-intelligence';
import { dateLabel, fmt, KIND_LABELS, plural, resolveYearFilter } from '@/lib/utils';
import type { Paycheque, Source } from '@/types/payday';

interface TaxesDashboardProps {
  paycheques: Paycheque[];
  sources: Source[];
  initialYear?: string;
  today: string;
}

export function TaxesDashboard({
  paycheques,
  sources,
  initialYear,
  today,
}: TaxesDashboardProps) {
  const { openPaychequeDialog, openSourceDialog } = useDialogs();
  const searchParams = useSearchParams();
  const yearParam = searchParams.get('year') ?? initialYear;

  const { activeYear, inY, yearOptions } = useMemo(
    () => resolveYearFilter(paycheques, yearParam, false, today),
    [paycheques, yearParam, today]
  );

  const sourcesById = useMemo(
    () => new Map(sources.map((s) => [s.id, s])),
    [sources]
  );

  const taxSummary = useMemo(
    () => computeAggregateTaxSummary(inY, sourcesById),
    [inY, sourcesById]
  );

  const partialCoverage =
    taxSummary.breakdownCoverageCount > 0 &&
    taxSummary.breakdownCoverageCount < taxSummary.totalPaychequeCount;
  const grossBase = Math.max(
    partialCoverage ? taxSummary.trackedGrossCents : taxSummary.totalEffectiveGrossCents,
    1
  );
  const barNetCents = partialCoverage
    ? taxSummary.trackedNetCents
    : taxSummary.totalTrueSpendableNetCents;
  const barResCents = partialCoverage ? 0 : taxSummary.totalContractorTaxReserveCents;
  const barWithheldCents = partialCoverage
    ? taxSummary.trackedWithheldCents
    : taxSummary.totalWithheldCents;
  const segNetPct = (barNetCents / grossBase) * 100;
  const segResPct = (barResCents / grossBase) * 100;
  const segWithheldPct = (barWithheldCents / grossBase) * 100;

  const sourceTaxRows = useMemo(() => {
    return sources
      .map((s) => {
        const ps = inY.filter((p) => p.source_id === s.id);
        const sum = computeAggregateTaxSummary(ps, sourcesById);
        return { source: s, count: ps.length, sum };
      })
      .filter((r) => r.count > 0 || !r.source.archived);
  }, [sources, inY, sourcesById]);

  const trackedPaycheques = useMemo(() => {
    return inY
      .map((p) => {
        const s = sourcesById.get(p.source_id);
        const b = computePaychequeBreakdown(p, s);
        return { p, s, b };
      })
      .filter((item) => item.b.hasGrossBreakdown || item.b.contractorTaxReserveCents > 0);
  }, [inY, sourcesById]);

  return (
    <section>
      <div className="hero animate-enter">
        <div>
          <h1 className="text-[15px] font-medium text-[#b9c8ce]">
            {activeYear === 'all'
              ? 'Spendable across all years'
              : `Spendable in ${activeYear}`}
          </h1>
          <p className="num text-[clamp(2.75rem,7vw,5.25rem)] leading-[1.05] tracking-[-0.04em] mt-1.5 mb-2.5">
            {fmt(taxSummary.totalTrueSpendableNetCents)}
          </p>
          <p className="text-[#b9c8ce] text-[15px]">
            <b className="font-medium text-[#6fe0b0]">
              {(taxSummary.netRetentionRateBps / 100).toFixed(1)}% retained
            </b>{' '}
            {partialCoverage ? 'on tracked stubs · ' : '· '}
            {fmt(taxSummary.totalEffectiveGrossCents)} total gross ·{' '}
            {fmt(taxSummary.totalWithheldCents)} withheld at source
            {taxSummary.totalContractorTaxReserveCents > 0
              ? ` · ${fmt(taxSummary.totalContractorTaxReserveCents)} contractor reserve`
              : ''}
          </p>
        </div>
        <div className="flex flex-row md:flex-col justify-between items-center md:items-end gap-4 w-full md:w-auto flex-wrap">
          <YearDropdown activeYear={activeYear} options={yearOptions} />
          <p className="text-sm text-[#b9c8ce]">
            {taxSummary.breakdownCoverageCount} of {taxSummary.totalPaychequeCount}{' '}
            {taxSummary.totalPaychequeCount === 1 ? 'paycheque' : 'paycheques'} with paystub data
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
        <article className="card md:col-span-6 lg:col-span-3">
          <p className="text-sm text-muted">Gross income</p>
          <p className="num text-[25px] leading-[1.25] tracking-[-0.03em] mt-1.5 mb-0.5 truncate">
            {fmt(taxSummary.totalEffectiveGrossCents)}
          </p>
          <p className="text-sm text-muted">
            {taxSummary.effectiveGrossHourlyCents
              ? `${fmt(taxSummary.effectiveGrossHourlyCents)}/h gross across timed stubs`
              : `${taxSummary.breakdownCoverageCount} of ${taxSummary.totalPaychequeCount} stubs tracked`}
          </p>
        </article>
        <article className="card md:col-span-6 lg:col-span-3">
          <p className="text-sm text-muted">Withheld at source</p>
          <p className="num text-[25px] leading-[1.25] tracking-[-0.03em] mt-1.5 mb-0.5 truncate">
            {fmt(taxSummary.totalWithheldCents)}
          </p>
          <p className="text-sm text-muted">
            Tax {fmt(taxSummary.totalExplicitTaxCents)} · Deductions{' '}
            {fmt(taxSummary.totalExplicitDeductionsCents)}
          </p>
        </article>
        <article className="card md:col-span-6 lg:col-span-3">
          <p className="text-sm text-muted">Kept after deductions</p>
          <p className="num text-[25px] leading-[1.25] tracking-[-0.03em] mt-1.5 mb-0.5 truncate">
            {(taxSummary.netRetentionRateBps / 100).toFixed(1)}%
          </p>
          <p className="text-sm text-muted">
            {taxSummary.breakdownCoverageCount
              ? `${(taxSummary.effectiveDeductionRateBps / 100).toFixed(1)}% average deduction rate`
              : '100% retained on net-only stubs'}
          </p>
        </article>
        <article className="card md:col-span-6 lg:col-span-3">
          <p className="text-sm text-muted">Tax to set aside</p>
          <p className="num text-[25px] leading-[1.25] tracking-[-0.03em] mt-1.5 mb-0.5 truncate">
            {fmt(taxSummary.totalContractorTaxReserveCents)}{' '}
            {taxSummary.totalContractorTaxReserveCents > 0 ? (
              <span className="pill-reserve">Set aside</span>
            ) : null}
          </p>
          <p className="text-sm text-muted">
            From {fmt(taxSummary.totalUntaxedNetCents)} untaxed deposits
          </p>
        </article>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
        <article className="card md:col-span-12">
          <div className="flex items-center justify-between gap-3 mb-3.5">
            <div>
              <h2 className="text-base font-medium tracking-[-0.01em]">
                Where your gross pay went
              </h2>
              <p className="text-sm text-muted">
                {partialCoverage
                  ? `Based on ${taxSummary.breakdownCoverageCount} of ${taxSummary.totalPaychequeCount} paycheques with gross pay logged.`
                  : 'How much you keep, how much to set aside for tax, and how much was withheld.'}
              </p>
            </div>
            {taxSummary.breakdownCoverageCount > 0 ? (
              <span className="text-xs font-medium py-[3px] px-[9px] rounded-full bg-surface text-muted">
                {Math.round(
                  (taxSummary.breakdownCoverageCount /
                    Math.max(taxSummary.totalPaychequeCount, 1)) *
                  100
                )}
                % of paystubs tracked
              </span>
            ) : null}
          </div>
          <div
            className="w-full h-2.5 rounded-full bg-surface overflow-hidden flex my-3"
            role="img"
            aria-label="Income retention breakdown"
          >
            <span
              className="bg-up h-full"
              style={{ width: `${segNetPct}%` }}
              title={`${partialCoverage ? 'Net (tracked)' : 'Spendable'}: ${fmt(barNetCents)} (${segNetPct.toFixed(1)}%)`}
            />
            {barResCents > 0 ? (
              <span
                className="bg-warn h-full"
                style={{ width: `${segResPct}%` }}
                title={`Tax to set aside: ${fmt(barResCents)} (${segResPct.toFixed(1)}%)`}
              />
            ) : null}
            {barWithheldCents > 0 ? (
              <span
                className="bg-down h-full"
                style={{ width: `${segWithheldPct}%` }}
                title={`Withheld at source: ${fmt(barWithheldCents)} (${segWithheldPct.toFixed(1)}%)`}
              />
            ) : null}
          </div>
          <div className="flex flex-wrap gap-[18px] mt-2">
            <span className="inline-flex items-center gap-2 text-sm">
              <span className="size-2.5 rounded-full bg-up shrink-0 inline-block" />
              {partialCoverage ? 'Net (tracked)' : 'Spendable'}:{' '}
              <b className="num font-medium">{fmt(barNetCents)}</b> ({segNetPct.toFixed(1)}%)
            </span>
            {!partialCoverage ? (
              <span className="inline-flex items-center gap-2 text-sm">
                <span className="size-2.5 rounded-full bg-warn shrink-0 inline-block" />
                Tax to set aside:{' '}
                <b className="num font-medium">{fmt(barResCents)}</b> ({segResPct.toFixed(1)}%)
              </span>
            ) : null}
            <span className="inline-flex items-center gap-2 text-sm">
              <span className="size-2.5 rounded-full bg-down shrink-0 inline-block" />
              Withheld tax and deductions:{' '}
              <b className="num font-medium">{fmt(barWithheldCents)}</b> (
              {segWithheldPct.toFixed(1)}%)
            </span>
          </div>
        </article>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
        <article className="card overflow-x-auto p-0 md:col-span-12">
          <div className="flex items-center justify-between gap-4 flex-wrap pt-5 px-[22px] pb-4 border-b border-line">
            <div>
              <h2 className="text-[17px] font-medium tracking-[-0.01em]">Tax by source</h2>
              <p className="text-sm text-muted mt-0.5">
                Select a source to set whether its payer withholds tax or you set some aside
                yourself.
              </p>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th scope="col">Source</th>
                <th scope="col">Tax handling</th>
                <th scope="col" className="text-right whitespace-nowrap">
                  Gross
                </th>
                <th scope="col" className="text-right whitespace-nowrap">
                  Withheld
                </th>
                <th scope="col" className="text-right whitespace-nowrap">
                  Set aside
                </th>
                <th scope="col" className="text-right whitespace-nowrap">
                  Spendable
                </th>
              </tr>
            </thead>
            <tbody>
              {sourceTaxRows.map(({ source: s, count, sum }) => {
                const isUntaxed = s.is_tax_withheld === 0;
                return (
                  <tr
                    key={s.id}
                    className="transition-colors duration-150 hover:bg-[#f4f8f9]"
                  >
                    <td>
                      <span className="inline-flex items-center gap-2 whitespace-nowrap">
                        <span
                          className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
                          style={{ '--c': s.color } as CSSProperties}
                        />
                        <button
                          type="button"
                          className="link"
                          aria-label={`Edit tax treatment for ${s.name}`}
                          onClick={() => openSourceDialog(s)}
                        >
                          <b className="font-medium">{s.name}</b>
                        </button>
                        <span className="text-xs font-medium py-[3px] px-[9px] rounded-full bg-surface text-muted">
                          {KIND_LABELS[s.kind]}
                        </span>
                        <span className="text-[13px] text-muted">
                          {plural(count, 'cheque')}
                        </span>
                      </span>
                    </td>
                    <td>
                      {isUntaxed ? (
                        <span className="pill-reserve">
                          Untaxed · {((s.tax_reserve_bps ?? 0) / 100).toFixed(0)}% reserve
                        </span>
                      ) : (
                        <span className="text-xs font-medium py-[3px] px-[9px] rounded-full bg-surface text-muted">
                          Withheld at source
                        </span>
                      )}
                    </td>
                    <td className="num text-right">{fmt(sum.totalEffectiveGrossCents)}</td>
                    <td className="num text-right text-muted">
                      {sum.totalWithheldCents > 0 ? `-${fmt(sum.totalWithheldCents)}` : '—'}
                    </td>
                    <td className="num text-right">
                      {sum.totalContractorTaxReserveCents > 0 ? (
                        <span className="pill-reserve">
                          {fmt(sum.totalContractorTaxReserveCents)}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="num text-right">{fmt(sum.totalTrueSpendableNetCents)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </article>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
        <article className="card overflow-x-auto p-0 md:col-span-12">
          <div className="flex items-center justify-between gap-4 flex-wrap pt-5 px-[22px] pb-4 border-b border-line">
            <div>
              <h2 className="text-[17px] font-medium tracking-[-0.01em]">Paystub details</h2>
              <p className="text-sm text-muted mt-0.5">
                Paycheques with gross pay, tax, deductions, or a tax set-aside logged. Select a
                date to edit.
              </p>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Source</th>
                <th scope="col" className="text-right whitespace-nowrap">
                  Gross
                </th>
                <th scope="col" className="text-right whitespace-nowrap">
                  Tax
                </th>
                <th scope="col" className="text-right whitespace-nowrap">
                  Deductions
                </th>
                <th scope="col" className="text-right whitespace-nowrap">
                  Set aside
                </th>
                <th scope="col" className="text-right whitespace-nowrap">
                  Take-home
                </th>
              </tr>
            </thead>
            {trackedPaycheques.length ? (
              <tbody>
                {trackedPaycheques.map(({ p, s, b }) => (
                  <tr
                    key={p.id}
                    className="transition-colors duration-150 hover:bg-[#f4f8f9]"
                  >
                    <td>
                      <button
                        type="button"
                        className="link"
                        aria-label={`Edit ${s?.name || 'Unknown'} paycheque on ${dateLabel(p.paid_on)} for ${fmt(p.amount_cents)}`}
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
                    <td>
                      <span className="inline-flex items-center gap-2 whitespace-nowrap">
                        <span
                          className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
                          style={{ '--c': s?.color || '#94a3b8' } as CSSProperties}
                        />
                        {s?.name || 'Unknown'}
                      </span>
                    </td>
                    <td className="num text-right">{fmt(b.effectiveGrossCents)}</td>
                    <td className="num text-right text-muted">
                      {b.explicitTaxCents > 0 ? `-${fmt(b.explicitTaxCents)}` : '—'}
                    </td>
                    <td className="num text-right text-muted">
                      {b.explicitDeductionsCents + b.unclassifiedWithheldCents > 0
                        ? `-${fmt(b.explicitDeductionsCents + b.unclassifiedWithheldCents)}`
                        : '—'}
                    </td>
                    <td className="num text-right">
                      {b.contractorTaxReserveCents > 0 ? (
                        <span className="pill-reserve">
                          {fmt(b.contractorTaxReserveCents)}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="num text-right">
                      {fmt(b.netCents)}
                      {b.hasGrossBreakdown ? (
                        <span className="block text-xs text-muted font-mono mt-0.5">
                          {(b.netRetentionBps / 100).toFixed(1)}% retained
                        </span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            ) : (
              <tbody>
                <tr>
                  <td colSpan={7} className="text-center text-muted py-12 px-4">
                    No paystub details in this period yet. Open a paycheque and choose &ldquo;+ Add
                    paystub breakdown&rdquo; to log gross pay, tax, and deductions.
                  </td>
                </tr>
              </tbody>
            )}
          </table>
        </article>
      </div>
    </section>
  );
}

