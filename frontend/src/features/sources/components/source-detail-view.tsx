'use client';

import { Fragment, useMemo, type CSSProperties, type MouseEvent } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Badge } from '@astryxdesign/core/Badge';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { PageHeader } from '@/components/layout/page-header';
import { YearDropdown } from '@/components/ui/year-dropdown';
import { computeAggregateTaxSummary } from '@/lib/tax-intelligence';
import { cn, dateLabel, KIND_LABELS, plural, sumCents, withYearQuery } from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import { computeSourceYearSlice } from '../lib/compute-source-detail';
import {
  SourceDetailHeaderActions,
  SourceRecordItemButton,
} from './source-detail-actions';
import { SourceIncomeChart } from './source-income-chart';
import { SourcePaychequeLedger } from './source-paycheque-ledger';
import type { SourceDetailData } from '../types/source-types';

export function SourceDetailView({
  data,
  searchQuery,
}: {
  data: SourceDetailData;
  searchQuery?: string;
}) {
  const { fmt } = useMoney();
  const searchParams = useSearchParams();
  const yearParam = searchParams.get('year') ?? undefined;
  const {
    source,
    allPaycheques,
    allocations,
    today,
    srcAllPs,
    srcCadence,
    srcTimeline,
    upcomingForSource,
  } = data;

  const {
    srcYears,
    srcYear,
    srcIsAll,
    srcPs,
    srcSum,
    srcSharePct,
    srcAvg,
    srcMaxP,
    srcMinP,
    srcMedian,
    srcTimedCount,
    srcHours,
    srcTimedSum,
    srcActiveMonths,
    srcBestMonth,
    srcYearOptions,
  } = useMemo(
    () => computeSourceYearSlice(srcAllPs, allPaycheques, yearParam, today),
    [srcAllPs, allPaycheques, yearParam, today]
  );

  const handleYearLinkClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    window.history.pushState(null, '', href);
  };

  const taxSum = computeAggregateTaxSummary(srcPs, new Map([[source.id, source]]));
  const SCHEDULE_LABELS: Record<string, string> = {
    weekly: 'Weekly (set)',
    biweekly: 'Biweekly (set)',
    semimonthly: 'Semi-monthly (set)',
    monthly: 'Monthly (set)',
    irregular: 'Irregular (set)',
  };
  const explicitScheduleLabel = source.pay_schedule
    ? SCHEDULE_LABELS[source.pay_schedule] ?? null
    : null;

  return (
    <section style={{ '--c': source.color } as CSSProperties}>
      <PageHeader
        title={source.name}
        backLink={{ href: withYearQuery('/sources', yearParam), label: 'Income sources' }}
        leading={
          <HStack gap={1.5} vAlign="center" wrap="wrap">
            <span className="size-3 rounded-[4px] bg-(--c) shrink-0" aria-hidden="true" />
            <Badge label={KIND_LABELS[source.kind]} />
            {source.archived ? <Badge label="Archived" /> : null}
            {!source.is_tax_withheld ? (
              <Badge
                variant="warning"
                label={`Tax reserve ${+((source.tax_reserve_bps ?? 0) / 100).toFixed(2)}% · ${fmt(
                  taxSum.totalContractorTaxReserveCents
                )}`}
              />
            ) : null}
          </HStack>
        }
        subtitle={
          srcPs.length
            ? `${plural(srcPs.length, 'paycheque')} · ${srcSharePct}% of ${
                srcIsAll ? 'all-time' : srcYear
              } income`
            : `No paycheques recorded for ${source.name}${srcIsAll ? ' yet' : ` in ${srcYear}`}.`
        }
        actions={
          <>
            <YearDropdown
              activeYear={srcYear}
              options={srcYearOptions}
              ariaLabel="Select source year"
            />
            <SourceDetailHeaderActions source={source} />
          </>
        }
      />

      <Card padding={6}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-l-[3px] border-l-(--c) pl-4">
          <div className="min-w-0">
            <Text as="p" type="supporting" weight="medium" color="secondary">
              {srcIsAll ? 'All-time take-home' : `Take-home in ${srcYear}`}
            </Text>
            <p className="num text-[clamp(2rem,4.5vw,3rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[var(--color-text-primary)] mt-1 mb-2">
              {fmt(srcSum)}
            </p>
            <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
              {srcPs.length
                ? `${dateLabel(srcPs.at(-1)!.paid_on, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })} – ${dateLabel(srcPs[0].paid_on, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}`
                : 'No deposits in this period.'}
            </Text>
          </div>
          <div className="md:text-right shrink-0">
            <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
              {upcomingForSource
                ? `Next est. ${dateLabel(upcomingForSource.next, {
                    month: 'short',
                    day: 'numeric',
                  })} · ≈ ${fmt(upcomingForSource.amount)}`
                : explicitScheduleLabel
                  ? explicitScheduleLabel
                  : srcCadence.weekday
                    ? `Usually paid on ${srcCadence.weekday}s${
                        srcCadence.gap ? ` · ~${srcCadence.gap}d cycle` : ''
                      }`
                    : plural(srcYears.length, 'active year')}
            </Text>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
        <div className="md:col-span-6 lg:col-span-3">
          <Card padding={5} height="100%">
            <Text as="p" type="supporting" color="secondary">
              Average deposit
            </Text>
            <p className="num text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] mt-1.5 mb-0.5 truncate">
              {srcPs.length ? fmt(srcAvg) : '—'}
            </p>
            <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
              {srcPs.length && srcMinP && srcMaxP
                ? `Range ${fmt(srcMinP.amount_cents)} – ${fmt(srcMaxP.amount_cents)}`
                : 'No pay yet'}
            </Text>
          </Card>
        </div>
        <div className="md:col-span-6 lg:col-span-3">
          <Card padding={5} height="100%">
            <Text as="p" type="supporting" color="secondary">
              Monthly average
            </Text>
            <p className="num text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] mt-1.5 mb-0.5 truncate">
              {srcActiveMonths ? fmt(srcSum / srcActiveMonths) : '—'}
            </p>
            <Text as="p" type="supporting" color="secondary">
              {srcActiveMonths ? `across ${plural(srcActiveMonths, 'month')} with pay` : 'No pay yet'}
            </Text>
          </Card>
        </div>
        <div className="md:col-span-6 lg:col-span-3">
          <Card padding={5} height="100%">
            <Text as="p" type="supporting" color="secondary">
              Best month
            </Text>
            <p className="font-semibold text-[24px] leading-[1.25] tracking-[-0.02em] mt-1.5 mb-0.5 truncate">
              {srcBestMonth
                ? dateLabel(`${srcBestMonth[0]}-01`, { month: 'short', year: 'numeric' })
                : '—'}
            </p>
            <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
              {srcBestMonth ? fmt(srcBestMonth[1]) : 'No pay yet'}
            </Text>
          </Card>
        </div>
        <div className="md:col-span-6 lg:col-span-3">
          <Card padding={5} height="100%">
            {srcHours > 0 ? (
              <Fragment>
                <Text as="p" type="supporting" color="secondary">
                  Take-home per hour
                </Text>
                <p className="num text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] mt-1.5 mb-0.5 truncate">
                  {fmt(srcTimedSum / srcHours)}/h net
                </p>
                <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                  {taxSum.effectiveGrossHourlyCents &&
                  taxSum.effectiveGrossHourlyCents > Math.round(srcTimedSum / srcHours)
                    ? `${fmt(taxSum.effectiveGrossHourlyCents)}/h gross · `
                    : ''}
                  {+srcHours.toFixed(2)} h across {plural(srcTimedCount, 'paycheque')}
                </Text>
              </Fragment>
            ) : (
              <Fragment>
                <Text as="p" type="supporting" color="secondary">
                  Pay cadence
                </Text>
                <p className="font-semibold text-[24px] leading-[1.25] tracking-[-0.02em] mt-1.5 mb-0.5 truncate">
                  {explicitScheduleLabel ??
                    (srcCadence.gap ? `Every ~${srcCadence.gap} days` : srcCadence.weekday || '—')}
                </p>
                <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                  {srcPs.length ? `Median deposit ${fmt(srcMedian)}` : 'No pay yet'}
                </Text>
              </Fragment>
            )}
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
        <div className="md:col-span-12 lg:col-span-8">
          <Card padding={5} height="100%">
            <HStack hAlign="between" vAlign="center" gap={3} className="mb-3.5">
              <Heading level={3} accessibilityLevel={2} weight="semibold">
                Monthly income · {source.name}
              </Heading>
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {srcIsAll ? 'All recorded months' : `Jan – Dec ${srcYear}`}
              </Text>
            </HStack>
            <SourceIncomeChart
              source={source}
              srcPs={srcPs}
              srcIsAll={srcIsAll}
              srcYear={srcYear}
              srcTimeline={srcTimeline}
            />
          </Card>
        </div>
        <div className="md:col-span-12 lg:col-span-4 flex flex-col gap-4">
          <Card padding={5}>
            <HStack hAlign="between" vAlign="center" gap={3} className="mb-3">
              <Heading level={3} accessibilityLevel={2} weight="semibold">
                By year
              </Heading>
              {!srcIsAll ? (
                <Link
                  className="text-[13px] font-medium text-[var(--color-text-accent)] hover:underline"
                  href={`/sources/${source.id}?year=all`}
                  scroll={false}
                  onClick={(e) => handleYearLinkClick(e, `/sources/${source.id}?year=all`)}
                >
                  Show all
                </Link>
              ) : null}
            </HStack>
            <ul className="list-none m-0 p-0 divide-y divide-[var(--color-border)]">
              {srcYears.map((y) => {
                const yPs = srcAllPs.filter((p) => p.paid_on.startsWith(`${y}-`));
                const yTot = sumCents(yPs);
                const allTot = Math.max(sumCents(srcAllPs), 1);
                const pct = Math.round((yTot / allTot) * 100);
                const isSel = srcYear === y;
                const yearHref = `/sources/${source.id}?year=${isSel ? 'all' : y}`;
                return (
                  <li key={y} className="py-2 first:pt-0 last:pb-0">
                    <Link
                      href={yearHref}
                      scroll={false}
                      onClick={(e) => handleYearLinkClick(e, yearHref)}
                      className={cn(
                        'flex items-center gap-3 w-[calc(100%+16px)] -mx-2 py-2 px-2 rounded-[var(--radius-element,10px)] cursor-pointer no-underline text-inherit transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]',
                        isSel
                          ? 'bg-[var(--color-accent-soft)]'
                          : 'hover:bg-[var(--color-background-muted)]'
                      )}
                    >
                      <span className="flex-1 min-w-0 grid">
                        <span className="font-medium text-[14px]">
                          {y}{' '}
                          <span className="text-[13px] text-[var(--color-text-secondary)] font-normal">
                            · {plural(yPs.length, 'paycheque')}
                          </span>
                        </span>
                        <span className="block h-1.5 rounded-full bg-[var(--color-background-muted)] overflow-hidden mt-1.5">
                          <i
                            className="block h-full rounded-full"
                            style={{ width: `${Math.max(4, pct)}%`, background: source.color }}
                          />
                        </span>
                      </span>
                      <span className="grid justify-items-end gap-0.5 text-[13px]">
                        <span className="num font-semibold">{fmt(yTot)}</span>
                        <span className="text-[12px] text-[var(--color-text-secondary)] num">
                          {pct}%
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card padding={5} height="100%">
            <Heading level={3} accessibilityLevel={2} weight="semibold" className="mb-3">
              Source records
            </Heading>
            <ul className="list-none m-0 p-0 divide-y divide-[var(--color-border)]">
              {srcMaxP && srcMinP ? (
                <Fragment>
                  <li className="py-2 first:pt-0">
                    <SourceRecordItemButton title="Biggest deposit" paycheque={srcMaxP} />
                  </li>
                  <li className="py-2">
                    <SourceRecordItemButton title="Smallest deposit" paycheque={srcMinP} />
                  </li>
                  <li className="flex items-center gap-3 pt-2.5">
                    <span className="flex-1 min-w-0 grid">
                      <span className="font-medium text-[14px]">Median deposit</span>
                      <span className="text-[13px] text-[var(--color-text-secondary)]">
                        Middle paycheque in {srcIsAll ? 'all years' : srcYear}
                      </span>
                    </span>
                    <span className="num text-[14px] font-semibold">{fmt(srcMedian)}</span>
                  </li>
                </Fragment>
              ) : (
                <li className="text-[14px] text-[var(--color-text-secondary)]">
                  No paycheques recorded yet.
                </li>
              )}
            </ul>
          </Card>
        </div>
      </div>

      <SourcePaychequeLedger
        source={source}
        srcPs={srcPs}
        allocations={allocations}
        srcAvg={srcAvg}
        srcIsAll={srcIsAll}
        srcYear={srcYear}
        initialSearch={searchQuery}
      />
    </section>
  );
}
