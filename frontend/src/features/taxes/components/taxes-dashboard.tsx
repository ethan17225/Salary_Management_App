'use client';

import { useMemo, type CSSProperties } from 'react';
import { useSearchParams } from 'next/navigation';
import { PlusIcon } from '@heroicons/react/24/outline';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { PageHeader } from '@/components/layout/page-header';
import { ExportButton } from '@/components/ui/export-button';
import { useDialogs } from '@/components/ui/dialog-provider';
import { YearDropdown } from '@/components/ui/year-dropdown';
import {
  computeAggregateTaxSummary,
  computePaychequeBreakdown,
} from '@/lib/tax-intelligence';
import {
  dateLabel,
  KIND_LABELS,
  plural,
  previousYearSlice,
  ratePointsDelta,
  resolveYearFilter,
} from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import { TaxReserveChecklistCard } from './tax-reserve-checklist-card';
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
  const { fmt } = useMoney();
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
  const retentionDelta = useMemo(() => {
    if (activeYear === 'all') return null;
    if (taxSummary.coveredPaychequeCount === 0) return null;
    const prev = previousYearSlice(paycheques, activeYear, today);
    if (prev.length === 0 || inY.length === 0) return null;
    const prevSummary = computeAggregateTaxSummary(prev, sourcesById);
    if (prevSummary.coveredPaychequeCount === 0) return null;
    return ratePointsDelta(
      taxSummary.netRetentionRateBps,
      prevSummary.netRetentionRateBps,
      activeYear - 1
    );
  }, [
    activeYear,
    paycheques,
    today,
    inY.length,
    sourcesById,
    taxSummary.coveredPaychequeCount,
    taxSummary.netRetentionRateBps,
  ]);

  const partialCoverage =
    taxSummary.coveredPaychequeCount > 0 &&
    taxSummary.coveredPaychequeCount < taxSummary.totalPaychequeCount;
  const grossBase = Math.max(
    partialCoverage ? taxSummary.coveredGrossEquivCents : taxSummary.totalEffectiveGrossCents,
    1
  );
  const barNetCents = partialCoverage
    ? taxSummary.coveredEarnedSpendableCents
    : taxSummary.totalEarnedSpendableCents;
  const barResCents = partialCoverage
    ? taxSummary.coveredReserveCents
    : taxSummary.totalContractorTaxReserveCents;
  const barWithheldCents = partialCoverage
    ? taxSummary.coveredWithheldCents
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
      <PageHeader
        title="Tax intelligence"
        subtitle="Gross pay, source withholdings, and contractor tax reserves"
        actions={
          <>
            <YearDropdown activeYear={activeYear} options={yearOptions} />
            {activeYear !== 'all' ? (
              <ExportButton
                href={`/api/export/tax-summary.csv?year=${activeYear}`}
                label="Export tax summary"
              />
            ) : null}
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

      <Card padding={6}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="min-w-0">
            <Text as="p" type="supporting" weight="medium" color="secondary">
              {activeYear === 'all'
                ? 'Yours to spend across all years'
                : `Yours to spend in ${activeYear}`}
            </Text>
            <p className="num text-[clamp(2rem,4.5vw,3rem)] font-semibold leading-[1.1] tracking-[-0.03em] mt-1 mb-2">
              {fmt(taxSummary.totalTrueSpendableNetCents)}
            </p>
            <HStack gap={2} vAlign="center" wrap="wrap">
              <Badge
                variant="success"
                label={`${(taxSummary.netRetentionRateBps / 100).toFixed(1)}% kept`}
              />
              <Text as="span" type="supporting" color="secondary" hasTabularNumbers>
                {partialCoverage ? 'on tracked stubs · ' : ''}
                {fmt(taxSummary.totalEffectiveGrossCents)} total gross ·{' '}
                {fmt(taxSummary.totalWithheldCents)} withheld at source
                {taxSummary.totalContractorTaxReserveCents > 0
                  ? ` · ${fmt(taxSummary.totalContractorTaxReserveCents)} contractor reserve`
                  : ''}
              </Text>
            </HStack>
          </div>
          <div className="md:text-right shrink-0">
            <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
              {taxSummary.breakdownCoverageCount} of {taxSummary.totalPaychequeCount}{' '}
              {taxSummary.totalPaychequeCount === 1 ? 'paycheque' : 'paycheques'} with paystub data
            </Text>
          </div>
        </div>
      </Card>

      <TaxReserveChecklistCard
        paycheques={paycheques}
        inYearPaycheques={inY}
        sourcesById={sourcesById}
        today={today}
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
        <div className="md:col-span-6 lg:col-span-3">
          <Card padding={5} height="100%">
            <Text as="p" type="supporting" color="secondary">
              Gross income
            </Text>
            <p className="num text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] mt-1.5 mb-0.5 truncate">
              {fmt(taxSummary.totalEffectiveGrossCents)}
            </p>
            <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
              {taxSummary.effectiveGrossHourlyCents
                ? `${fmt(taxSummary.effectiveGrossHourlyCents)}/h gross across timed stubs`
                : `${taxSummary.breakdownCoverageCount} of ${taxSummary.totalPaychequeCount} stubs tracked`}
            </Text>
          </Card>
        </div>
        <div className="md:col-span-6 lg:col-span-3">
          <Card padding={5} height="100%">
            <Text as="p" type="supporting" color="secondary">
              Withheld at source
            </Text>
            <p className="num text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] mt-1.5 mb-0.5 truncate">
              {fmt(taxSummary.totalWithheldCents)}
            </p>
            <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
              Tax {fmt(taxSummary.totalExplicitTaxCents)} · Deductions{' '}
              {fmt(taxSummary.totalExplicitDeductionsCents)}
              {taxSummary.totalUnclassifiedWithheldCents > 0
                ? ` · Other ${fmt(taxSummary.totalUnclassifiedWithheldCents)}`
                : ''}
            </Text>
          </Card>
        </div>
        <div className="md:col-span-6 lg:col-span-3">
          <Card padding={5} height="100%">
            <Text as="p" type="supporting" color="secondary">
              Kept after deductions
            </Text>
            <p className="num text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] mt-1.5 mb-0.5 truncate">
              {(taxSummary.netRetentionRateBps / 100).toFixed(1)}%
            </p>
            {retentionDelta ? <Badge label={retentionDelta} /> : null}
            <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
              {taxSummary.breakdownCoverageCount > 0
                ? `${(taxSummary.effectiveDeductionRateBps / 100).toFixed(1)}% average deduction rate`
                : taxSummary.totalContractorTaxReserveCents > 0
                  ? `${(taxSummary.effectiveDeductionRateBps / 100).toFixed(1)}% set aside for taxes`
                  : '100% retained on net-only stubs'}
            </Text>
          </Card>
        </div>
        <div className="md:col-span-6 lg:col-span-3">
          <Card padding={5} height="100%">
            <Text as="p" type="supporting" color="secondary">
              Tax to set aside
            </Text>
            <div className="flex items-center gap-2 mt-1.5 mb-0.5 flex-wrap">
              <p className="num text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] truncate">
                {fmt(taxSummary.totalContractorTaxReserveCents)}
              </p>
              {taxSummary.totalContractorTaxReserveCents > 0 ? (
                <Badge variant="warning" label="Set aside" />
              ) : null}
            </div>
            <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
              From {fmt(taxSummary.totalUntaxedNetCents)} untaxed deposits
            </Text>
          </Card>
        </div>
      </div>

      <div className="mt-4">
        <Card padding={5}>
          <div className="flex items-center justify-between gap-3 mb-3.5 flex-wrap">
            <div>
              <Heading level={3} accessibilityLevel={2} weight="semibold">
                Where your gross pay went
              </Heading>
              <Text as="p" type="supporting" color="secondary">
                {partialCoverage
                  ? `Based on ${taxSummary.coveredPaychequeCount} of ${taxSummary.totalPaychequeCount} paycheques with gross or tax-reserve details.`
                  : 'How much you keep, how much to set aside for tax, and how much was withheld.'}
              </Text>
            </div>
            {taxSummary.breakdownCoverageCount > 0 ? (
              <Badge
                label={`${Math.round(
                  (taxSummary.breakdownCoverageCount /
                    Math.max(taxSummary.totalPaychequeCount, 1)) *
                    100
                )}% of paystubs tracked`}
              />
            ) : null}
          </div>
          <div
            className="payday-bar-track w-full h-2.5 rounded-full bg-[var(--color-background-muted)] overflow-hidden flex my-3"
            role="img"
            aria-label="Income retention breakdown"
          >
            <span
              className="bg-[var(--up)] h-full"
              style={{ width: `${segNetPct}%` }}
              title={`${partialCoverage ? 'Net (tracked)' : 'Spendable'}: ${fmt(barNetCents)} (${segNetPct.toFixed(1)}%)`}
            />
            {barResCents > 0 ? (
              <span
                className="bg-[var(--warn)] h-full"
                style={{ width: `${segResPct}%` }}
                title={`Tax to set aside: ${fmt(barResCents)} (${segResPct.toFixed(1)}%)`}
              />
            ) : null}
            {barWithheldCents > 0 ? (
              <span
                className="bg-[var(--down)] h-full"
                style={{ width: `${segWithheldPct}%` }}
                title={`Withheld at source: ${fmt(barWithheldCents)} (${segWithheldPct.toFixed(1)}%)`}
              />
            ) : null}
          </div>
          <div className="flex flex-wrap gap-5 mt-2">
            <span className="inline-flex items-center gap-2 text-[14px]">
              <span className="size-2.5 rounded-full bg-[var(--up)] shrink-0 inline-block" />
              {partialCoverage ? 'Spendable (tracked)' : 'Spendable'}:{' '}
              <strong className="num font-semibold">{fmt(barNetCents)}</strong> (
              {segNetPct.toFixed(1)}%)
            </span>
            <span className="inline-flex items-center gap-2 text-[14px]">
              <span className="size-2.5 rounded-full bg-[var(--warn)] shrink-0 inline-block" />
              Tax to set aside:{' '}
              <strong className="num font-semibold">{fmt(barResCents)}</strong> (
              {segResPct.toFixed(1)}%)
            </span>
            <span className="inline-flex items-center gap-2 text-[14px]">
              <span className="size-2.5 rounded-full bg-[var(--down)] shrink-0 inline-block" />
              Withheld tax and deductions:{' '}
              <strong className="num font-semibold">{fmt(barWithheldCents)}</strong> (
              {segWithheldPct.toFixed(1)}%)
            </span>
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <Card padding={0}>
          <div className="p-5 border-b border-[var(--color-border)]">
            <Heading level={3} accessibilityLevel={2} weight="semibold">
              Tax by source
            </Heading>
            <Text as="p" type="supporting" color="secondary">
              Select a source to configure whether its payer withholds tax or you set some aside
              yourself.
            </Text>
          </div>
          <div
            tabIndex={0}
            role="region"
            aria-label="Tax breakdown by income source"
            className="overflow-x-auto payday-scroll"
          >
            <table className="payday-table">
              <caption className="sr-only">Tax breakdown by income source</caption>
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
                  const isUntaxed = !s.is_tax_withheld;
                  return (
                    <tr
                      key={s.id}
                      className="transition-colors duration-150 hover:bg-[var(--color-background-muted)]/60"
                    >
                      <td>
                        <span className="inline-flex items-center gap-2 whitespace-nowrap">
                          <span
                            className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
                            style={{ '--c': s.color } as CSSProperties}
                          />
                          <button
                            type="button"
                            className="payday-link"
                            aria-label={`Edit tax treatment for ${s.name}`}
                            onClick={() => openSourceDialog(s)}
                          >
                            {s.name}
                          </button>
                          <Badge label={KIND_LABELS[s.kind]} />
                          <span className="text-[13px] text-[var(--color-text-secondary)]">
                            {plural(count, 'cheque')}
                          </span>
                        </span>
                      </td>
                      <td>
                        {isUntaxed ? (
                          <Badge
                            variant="warning"
                            label={`Untaxed · ${((s.tax_reserve_bps ?? 0) / 100).toFixed(0)}% reserve`}
                          />
                        ) : (
                          <Badge label="Withheld at source" />
                        )}
                      </td>
                      <td className="num text-right">{fmt(sum.totalEffectiveGrossCents)}</td>
                      <td className="num text-right text-[var(--color-text-secondary)]">
                        {sum.totalWithheldCents > 0 ? `-${fmt(sum.totalWithheldCents)}` : '—'}
                      </td>
                      <td className="num text-right">
                        {sum.totalContractorTaxReserveCents > 0 ? (
                          <Badge
                            variant="warning"
                            label={fmt(sum.totalContractorTaxReserveCents)}
                          />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="num text-right font-semibold">
                        {fmt(sum.totalTrueSpendableNetCents)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <div className="mt-4">
        <Card padding={0}>
          <div className="p-5 border-b border-[var(--color-border)]">
            <Heading level={3} accessibilityLevel={2} weight="semibold">
              Paystub details
            </Heading>
            <Text as="p" type="supporting" color="secondary">
              Paycheques with gross pay, tax, deductions, or a tax set-aside added. Select a date
              to edit.
            </Text>
          </div>
          <div
            tabIndex={0}
            role="region"
            aria-label="Paycheques with paystub details"
            className="overflow-x-auto payday-scroll"
          >
            <table className="payday-table">
              <caption className="sr-only">Paycheques with paystub details</caption>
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
                    Other withheld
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
                      className="transition-colors duration-150 hover:bg-[var(--color-background-muted)]/60"
                    >
                      <td>
                        <button
                          type="button"
                          className="payday-link"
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
                      <td className="num text-right text-[var(--color-text-secondary)]">
                        {b.explicitTaxCents > 0 ? `-${fmt(b.explicitTaxCents)}` : '—'}
                      </td>
                      <td className="num text-right text-[var(--color-text-secondary)]">
                        {b.explicitDeductionsCents > 0
                          ? `-${fmt(b.explicitDeductionsCents)}`
                          : '—'}
                      </td>
                      <td className="num text-right text-[var(--color-text-secondary)]">
                        {b.unclassifiedWithheldCents > 0
                          ? `-${fmt(b.unclassifiedWithheldCents)}`
                          : '—'}
                      </td>
                      <td className="num text-right">
                        {b.contractorTaxReserveCents > 0 ? (
                          <Badge variant="warning" label={fmt(b.contractorTaxReserveCents)} />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="num text-right">
                        <span className="font-medium">{fmt(b.netCents)}</span>
                        {b.hasGrossBreakdown || b.contractorTaxReserveCents > 0 ? (
                          <span className="block text-[12px] text-[var(--color-text-secondary)] num mt-0.5">
                            {(b.netRetentionBps / 100).toFixed(1)}% kept
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              ) : (
                <tbody>
                  <tr>
                    <td
                      colSpan={8}
                      className="text-center text-[var(--color-text-secondary)] py-12 px-4"
                    >
                      No paystub details in this period yet. Open a paycheque and choose &ldquo;+
                      Add paystub breakdown&rdquo; to add gross pay, tax, and deductions.
                    </td>
                  </tr>
                </tbody>
              )}
            </table>
          </div>
        </Card>
      </div>
    </section>
  );
}
