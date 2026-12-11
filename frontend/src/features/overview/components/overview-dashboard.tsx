'use client';

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowUpTrayIcon, PlusIcon } from '@heroicons/react/24/outline';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { PageHeader } from '@/components/layout/page-header';
import { useDialogs } from '@/components/ui/dialog-provider';
import { ExportButton } from '@/components/ui/export-button';
import { YearDropdown } from '@/components/ui/year-dropdown';
import { AddSourceButton } from '@/features/sources/components/source-detail-actions';
import { dateLabel, monthLabel, plural, subtractDaysIso, sumCents, withYearQuery } from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import { computeOverviewYearSlice } from '../lib/compute-overview';
import { GoalDialogTrigger } from './goal-dialog';
import { HeroTotalCounter } from './hero-total-counter';
import { LatestPaychequesList } from './latest-paycheques-list';
import {
  CumulativeIncomeChart,
  MonthlyIncomeChart,
  SourceSplitChart,
} from './overview-charts';
import { UpcomingPaydaysList } from './upcoming-paydays-list';
import type { OverviewData } from '../types/overview-types';

const CHECKLIST_DISMISSED_KEY = 'chequemate-onboarding-dismissed';

export function OverviewDashboard({ data }: { data: OverviewData }) {
  const { fmt } = useMoney();
  const searchParams = useSearchParams();
  const yearParam = searchParams.get('year') ?? undefined;
  const { openPaychequeDialog, openImportDialog } = useDialogs();
  const {
    sources,
    paycheques,
    allocations,
    today,
    timelineMonths,
    thisMonthTotal,
    goalsByYear,
    bestEver,
    biggest,
    upcoming,
  } = data;

  const {
    curYear,
    activeYear,
    isAll,
    isCur,
    inY,
    sumY,
    bySrcEntries,
    prevTotal,
    prevPct,
    paidYearCount,
    activeMonths,
    bestPeriodMonth,
    topSrc,
    goal,
    goalYears,
    goalSum,
    goalIsCur,
    goalPct,
    daysInYr,
    daysDone,
    goalLeft,
    monthsLeft,
    yearOptions,
  } = useMemo(
    () => computeOverviewYearSlice(paycheques, goalsByYear, yearParam, today),
    [paycheques, goalsByYear, yearParam, today]
  );

  const landedOnLatest = !yearParam && activeYear !== 'all' && activeYear !== curYear;
  const dismissedStorageKey = `${CHECKLIST_DISMISSED_KEY}:${data.userId ?? 'anon'}`;
  const [checklistDismissed, setChecklistDismissed] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      setChecklistDismissed(window.localStorage.getItem(dismissedStorageKey) === '1');
    } catch {
      setChecklistDismissed(false);
    }
  }, [dismissedStorageKey]);
  const stepThreeDone = Object.keys(goalsByYear).length > 0 || allocations.length > 0;
  const checklistDone = sources.length > 0 && paycheques.length > 0 && stepThreeDone;
  // New workspaces always see it; after the first cheque it stays until done or hidden.
  const showChecklist =
    paycheques.length === 0 || (!checklistDone && checklistDismissed === false);

  const availableYears = useMemo(() => {
    const ys = new Set<number>([curYear, ...goalYears]);
    for (const [val] of yearOptions) {
      if (typeof val === 'number') ys.add(val);
    }
    if (typeof activeYear === 'number') ys.add(activeYear);
    return [...ys].sort((a, b) => b - a);
  }, [yearOptions, curYear, goalYears, activeYear]);

  const earnedByYear = useMemo(() => {
    const map = new Map<number, number>();
    for (const p of paycheques) {
      const yr = Number(p.paid_on.slice(0, 4));
      map.set(yr, (map.get(yr) ?? 0) + p.amount_cents);
    }
    return map;
  }, [paycheques]);

  const yearlyTotals = useMemo(() => {
    const allPaidYears = yearOptions.filter(
      (opt): opt is [number, string, number] => typeof opt[0] === 'number' && opt[2] > 0
    );
    const maxCents = allPaidYears.reduce((m, r) => Math.max(m, r[2]), 0);
    return {
      rows: allPaidYears.slice(0, 4),
      maxCents,
      totalYears: allPaidYears.length,
    };
  }, [yearOptions]);

  const srcById = (id: number) =>
    sources.find((s) => s.id === id) || { name: 'Unknown', color: '#94a3b8' };

  const activeSourcesCount = sources.filter((s) => !s.archived).length || bySrcEntries.length;
  const expectedToDateCents = Math.round((goal * daysDone) / Math.max(daysInYr, 1));
  const paceDeltaCents = goalSum - expectedToDateCents;
  const exportHref = isAll ? '/api/export.csv' : `/api/export.csv?year=${activeYear}`;
  const pendingSplitsCount = useMemo(() => {
    const cutoff = subtractDaysIso(today, 60);
    let count = 0;
    for (const p of paycheques) {
      if (p.paid_on < cutoff || !p.splits?.length) continue;
      for (const s of p.splits) {
        if (s.kind === 'bucket' && s.amount_cents > 0 && !s.completed_at) count += 1;
      }
    }
    return count;
  }, [paycheques, today]);

  return (
    <section>
      <PageHeader
        title="Overview"
        subtitle={`Net earnings across ${plural(activeSourcesCount, 'income source')} · ${dateLabel(
          today,
          { month: 'long', day: 'numeric', year: 'numeric' }
        )}`}
        actions={
          <>
            {pendingSplitsCount > 0 ? (
              <Button
                variant="secondary"
                size="sm"
                href={withYearQuery('/allocations', yearParam)}
                label={`${pendingSplitsCount} ${pendingSplitsCount === 1 ? 'transfer' : 'transfers'} to move`}
              />
            ) : null}
            <YearDropdown activeYear={activeYear} options={yearOptions} />
            <Button
              variant="secondary"
              icon={<ArrowUpTrayIcon className="size-4" aria-hidden="true" />}
              label="Import"
              onClick={openImportDialog}
            />
            {paycheques.length > 0 ? <ExportButton href={exportHref} label="Export" /> : null}
            <Button
              variant="primary"
              size="md"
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

      {landedOnLatest ? (
        <div className="mb-3 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-[var(--color-border)] bg-[var(--color-background-muted)] px-3.5 py-1.5 text-[13px] text-[var(--color-text-secondary)]">
          <span>
            Showing {activeYear}, your latest year with pay.
          </span>
          <Link
            href={withYearQuery('/', String(curYear))}
            className="font-medium text-[var(--color-text-accent)] hover:underline"
          >
            Switch to {curYear}
          </Link>
        </div>
      ) : null}

      <Card padding={6}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="min-w-0">
            <Text as="p" type="supporting" weight="medium" color="secondary">
              {isAll
                ? 'Earned across all years'
                : isCur
                  ? `Earned so far in ${activeYear}`
                  : `Earned in ${activeYear}`}
            </Text>
            <HeroTotalCounter totalCents={sumY} />
            <HStack gap={2} vAlign="center" wrap="wrap">
              {isAll ? (
                <Text as="p" type="supporting" color="secondary">
                  {inY.length
                    ? `${plural(inY.length, 'paycheque')} across ${plural(
                      bySrcEntries.length,
                      'source'
                    )} since ${dateLabel(inY.at(-1)!.paid_on, {
                      month: 'short',
                      year: 'numeric',
                    })}`
                    : 'No paycheques recorded yet.'}
                </Text>
              ) : prevPct !== null ? (
                <>
                  <Badge
                    variant={prevPct >= 0 ? 'success' : 'error'}
                    label={`${prevPct >= 0 ? '▲' : '▼'} ${Math.abs(prevPct).toFixed(0)}%`}
                  />
                  <Text
                    key={`${activeYear}-${prevTotal}`}
                    as="span"
                    type="supporting"
                    color="secondary"
                    hasTabularNumbers
                  >
                    against{' '}
                    <span className="payday-compare-highlight num">{fmt(prevTotal)}</span>{' '}
                    {isCur ? 'by this date in' : 'in'}{' '}
                    <span className="payday-compare-highlight payday-compare-highlight-delay num">
                      {(activeYear as number) - 1}
                    </span>
                  </Text>
                </>
              ) : paycheques.length > 0 ? (
                <Text as="p" type="supporting" color="secondary">
                  Nothing recorded in {(activeYear as number) - 1} to compare with.
                </Text>
              ) : null}
            </HStack>
          </div>
          <div className="md:text-right shrink-0">
            {isAll ? (
              <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                {paidYearCount
                  ? `${plural(paidYearCount, 'year')} · ${fmt(sumY / paidYearCount)} / yr avg`
                  : '0 paycheques'}
              </Text>
            ) : isCur ? (
              <div className="flex flex-col md:items-end gap-1">
                <span
                  key={`${activeYear}-${thisMonthTotal}`}
                  className="payday-compare-highlight num text-[22px] sm:text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--color-text-primary)]"
                >
                  {fmt(thisMonthTotal)}
                </span>
                <Text as="span" type="supporting" color="secondary">
                  so far this month
                </Text>
              </div>
            ) : (
              <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                {plural(inY.length, 'paycheque')}
              </Text>
            )}
          </div>
        </div>
      </Card>

      {showChecklist ? (
        <div className="mt-4">
          <Card padding={6}>
            <VStack gap={4}>
              <HStack hAlign="between" vAlign="start" gap={2}>
                <Heading level={2}>Get started in 3 steps</Heading>
                {paycheques.length > 0 ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    label="Hide checklist"
                    onClick={() => {
                      try {
                        window.localStorage.setItem(dismissedStorageKey, '1');
                      } catch {
                        // Storage unavailable (e.g. private browsing restrictions).
                      }
                      setChecklistDismissed(true);
                    }}
                  />
                ) : null}
              </HStack>
              <div>
                <Text as="p" type="supporting" color="secondary">
                  Set up your first employer or payer, add or import your paycheques, and track your
                  yearly goal.
                </Text>
              </div>
              <ol className="list-none m-0 p-0 grid gap-3">
                <li className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-[var(--radius-element,10px)] bg-[var(--color-background-muted)] border border-[var(--color-border)]">
                  <div>
                    <HStack gap={2} vAlign="center" wrap="wrap">
                      <Text type="label" weight="semibold">
                        1. Add an income source
                      </Text>
                      {sources.length > 0 ? (
                        <Badge
                          variant="success"
                          label={`✓ ${plural(sources.length, 'source')} added`}
                        />
                      ) : null}
                    </HStack>
                    <Text as="p" type="supporting" color="secondary">
                      Name an employer, freelance client, or government benefit.
                    </Text>
                  </div>
                  {sources.length === 0 ? (
                    <AddSourceButton />
                  ) : (
                    <Button
                      variant="secondary"
                      label="Manage sources"
                      href={withYearQuery('/sources', yearParam)}
                    />
                  )}
                </li>
                <li className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-[var(--radius-element,10px)] bg-[var(--color-background-muted)] border border-[var(--color-border)]">
                  <div>
                    <HStack gap={2} vAlign="center" wrap="wrap">
                      <Text type="label" weight="semibold">
                        2. Add your first paycheque
                      </Text>
                      {paycheques.length > 0 ? (
                        <Badge
                          variant="success"
                          label={`✓ ${plural(paycheques.length, 'paycheque')} added`}
                        />
                      ) : null}
                    </HStack>
                    <Text as="p" type="supporting" color="secondary">
                      Enter a single deposit, or import a spreadsheet, paystub PDF, or photo.
                    </Text>
                  </div>
                  <HStack gap={2} wrap="wrap">
                    <Button
                      variant={sources.length > 0 ? 'primary' : 'secondary'}
                      label="Add paycheque"
                      onClick={() => openPaychequeDialog()}
                    />
                    <Button variant="secondary" label="Import paycheques" onClick={openImportDialog} />
                  </HStack>
                </li>
                <li className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-[var(--radius-element,10px)] bg-[var(--color-background-muted)] border border-[var(--color-border)]">
                  <div>
                    <HStack gap={2} vAlign="center" wrap="wrap">
                      <Text type="label" weight="semibold">
                        3. Set a yearly goal or allocation plan
                      </Text>
                      {stepThreeDone ? <Badge variant="success" label="✓ Done" /> : null}
                    </HStack>
                    <Text as="p" type="supporting" color="secondary">
                      Track annual pacing and split every deposit into savings and bills.
                    </Text>
                  </div>
                  <HStack gap={2} wrap="wrap">
                    <GoalDialogTrigger
                      goalsByYear={goalsByYear}
                      availableYears={availableYears}
                      activeYear={activeYear}
                      curYear={curYear}
                    />
                    <Button
                      variant="secondary"
                      label="Allocation rules"
                      href={withYearQuery('/allocations', yearParam)}
                    />
                  </HStack>
                </li>
              </ol>
            </VStack>
          </Card>
        </div>
      ) : null}

      {paycheques.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
            <div className="md:col-span-6 lg:col-span-3">
              <Card padding={5} height="100%">
                <Text as="p" type="supporting" color="secondary">
                  Monthly average
                </Text>
                <p className="num text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] mt-1.5 mb-0.5 truncate">
                  {activeMonths ? fmt(sumY / activeMonths) : '—'}
                </p>
                <Text as="p" type="supporting" color="secondary">
                  {activeMonths
                    ? `across ${plural(activeMonths, 'month')} with pay`
                    : 'No pay yet'}
                </Text>
              </Card>
            </div>
            <div className="md:col-span-6 lg:col-span-3">
              <Card padding={5} height="100%">
                <Text as="p" type="supporting" color="secondary">
                  Best month
                </Text>
                <p className="font-semibold text-[24px] leading-[1.25] tracking-[-0.02em] mt-1.5 mb-0.5 truncate">
                  {bestPeriodMonth
                    ? dateLabel(
                      `${bestPeriodMonth[0]}-01`,
                      isAll ? { month: 'short', year: 'numeric' } : { month: 'long' }
                    )
                    : '—'}
                </p>
                <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                  {bestPeriodMonth ? fmt(bestPeriodMonth[1]) : 'No pay yet'}
                </Text>
              </Card>
            </div>
            <div className="md:col-span-6 lg:col-span-3">
              <Card padding={5} height="100%">
                <Text as="p" type="supporting" color="secondary">
                  Paycheques
                </Text>
                <p className="num text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] mt-1.5 mb-0.5 truncate">
                  {inY.length}
                </p>
                <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                  {inY.length ? `${fmt(sumY / inY.length)} each on average` : 'None yet'}
                </Text>
              </Card>
            </div>
            <div className="md:col-span-6 lg:col-span-3">
              <Card padding={5} height="100%">
                <Text as="p" type="supporting" color="secondary">
                  Top source
                </Text>
                <p className="font-semibold text-[24px] leading-[1.25] tracking-[-0.02em] mt-1.5 mb-0.5 truncate">
                  {topSrc ? srcById(topSrc[0]).name : '—'}
                </p>
                <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                  {topSrc
                    ? `${Math.round((topSrc[1] / sumY) * 100)}% of ${isAll ? 'total' : activeYear
                    } income`
                    : 'None yet'}
                </Text>
              </Card>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
            <div className="md:col-span-12 lg:col-span-8">
              <Card padding={5} height="100%">
                <div className="flex flex-col h-full">
                  <Heading level={3} accessibilityLevel={2} weight="semibold" className="mb-3.5 shrink-0">
                    Monthly income by source
                  </Heading>
                  <MonthlyIncomeChart
                    sources={sources}
                    inY={inY}
                    bySrcEntries={bySrcEntries}
                    isAll={isAll}
                    activeYear={activeYear}
                    timelineMonths={timelineMonths}
                    goalsByYear={goalsByYear}
                  />
                </div>
              </Card>
            </div>
            <div className="md:col-span-12 lg:col-span-4 flex flex-col gap-4">
              <Card padding={5}>
                <HStack hAlign="between" vAlign="center" gap={2} className="mb-3">
                  <Heading level={3} accessibilityLevel={2} weight="semibold">
                    {isAll ? 'All-years goal' : `${activeYear} goal`}
                  </Heading>
                  <GoalDialogTrigger
                    goalsByYear={goalsByYear}
                    availableYears={availableYears}
                    activeYear={activeYear}
                    curYear={curYear}
                  />
                </HStack>
                <VStack gap={3}>
                  {!goal ? (
                    <Text as="p" type="supporting" color="secondary">
                      {isAll
                        ? "Set a take-home goal for each year. ChequeMate sums them here and draws each year's monthly target on the chart."
                        : `Set a take-home number for ${activeYear}. ChequeMate tracks your pace and tells you what each month needs to bring in.`}
                    </Text>
                  ) : (
                    <>
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-[14px]">
                          <span className="num text-[22px] font-semibold text-[var(--color-text-primary)]">
                            {fmt(goalSum)}
                          </span>{' '}
                          <span className="text-[var(--color-text-secondary)]">
                            of <span className="num">{fmt(goal)}</span>
                          </span>
                        </p>
                        <span className="num text-[14px] font-semibold text-[var(--color-text-primary)]">
                          {goalPct.toFixed(0)}%
                        </span>
                      </div>
                      <ProgressBar
                        label={
                          isAll
                            ? 'Progress toward combined all-years goal'
                            : `Progress toward the ${activeYear} goal`
                        }
                        isLabelHidden
                        value={Math.min(100, Math.max(0, goalPct))}
                        max={100}
                        variant={goalPct >= 100 ? 'success' : 'accent'}
                      />
                      {goalIsCur ? (
                        <>
                          <div>
                            <Badge
                              variant={paceDeltaCents >= 0 ? 'success' : 'warning'}
                              label={`${paceDeltaCents >= 0 ? '▲' : '▼'} ${fmt(
                                Math.abs(paceDeltaCents)
                              )} ${paceDeltaCents >= 0 ? 'ahead' : 'behind'}`}
                            />
                          </div>
                          <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-[var(--color-border)]">
                            <div>
                              <dt className="text-[12px] text-[var(--color-text-secondary)]">
                                Projected
                              </dt>
                              <dd className="num text-[15px] font-semibold mt-0.5">
                                {fmt((goalSum / Math.max(daysDone, 1)) * daysInYr)}
                              </dd>
                            </div>
                            <div>
                              {goalLeft <= 0 ? (
                                <>
                                  <dt className="text-[12px] text-[var(--color-text-secondary)]">
                                    Status
                                  </dt>
                                  <dd className="text-[15px] font-semibold text-[var(--up)] mt-0.5">
                                    Reached
                                  </dd>
                                </>
                              ) : monthsLeft >= 1 ? (
                                <>
                                  <dt className="text-[12px] text-[var(--color-text-secondary)]">
                                    Needed / mo
                                  </dt>
                                  <dd className="num text-[15px] font-semibold mt-0.5">
                                    {fmt(goalLeft / monthsLeft)}
                                  </dd>
                                </>
                              ) : (
                                <>
                                  <dt className="text-[12px] text-[var(--color-text-secondary)]">
                                    Needed by Dec 31
                                  </dt>
                                  <dd className="num text-[15px] font-semibold mt-0.5">
                                    {fmt(goalLeft)}
                                  </dd>
                                </>
                              )}
                            </div>
                          </dl>
                        </>
                      ) : isAll ? (
                        <>
                          <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                            Sum of {plural(goalYears.length, 'year')} ·{' '}
                            {goalLeft <= 0 ? 'reached' : `${fmt(goalLeft)} remaining`}
                          </Text>
                          <ul className="list-none m-0 pt-2.5 px-0 pb-0 border-t border-[var(--color-border)] grid gap-1.5">
                            {goalYears.toReversed().map((y) => (
                              <li
                                key={y}
                                className="flex items-center justify-between gap-2 text-[13px]"
                              >
                                <span className="num font-medium text-[var(--color-text-primary)]">
                                  {y}
                                </span>
                                <span className="num text-[var(--color-text-secondary)]">
                                  {fmt(earnedByYear.get(y) ?? 0)} / {fmt(goalsByYear[y])}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </>
                      ) : (
                        <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                          {activeYear} goal{' '}
                          {goalLeft <= 0
                            ? 'reached'
                            : `· ${fmt(goalLeft)} ${(activeYear as number) > curYear ? 'remaining' : 'short'}`}
                        </Text>
                      )}
                    </>
                  )}
                </VStack>
              </Card>

              <Card padding={5} height="100%">
                <Heading level={3} accessibilityLevel={2} weight="semibold" className="mb-3">
                  Next paydays
                </Heading>
                <UpcomingPaydaysList upcoming={upcoming} paycheques={paycheques} today={today} />
              </Card>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
            <div className="md:col-span-12 lg:col-span-5">
              <Card padding={5} height="100%">
                <div className="flex flex-col h-full">
                  <Heading level={3} accessibilityLevel={2} weight="semibold" className="mb-3.5 shrink-0">
                    {isAll
                      ? 'Cumulative income'
                      : `${activeYear} against ${(activeYear as number) - 1}`}
                  </Heading>
                  <CumulativeIncomeChart
                    paycheques={paycheques}
                    inY={inY}
                    isAll={isAll}
                    isCur={isCur}
                    activeYear={activeYear}
                    timelineMonths={timelineMonths}
                    today={today}
                    goal={isAll ? 0 : goal}
                  />
                </div>
              </Card>
            </div>
            <div className="md:col-span-6 lg:col-span-3">
              <Card padding={5} height="100%">
                <div className="flex flex-col h-full">
                  <Heading level={3} accessibilityLevel={2} weight="semibold" className="mb-3.5 shrink-0">
                    Where it came from
                  </Heading>
                  <SourceSplitChart
                    sources={sources}
                    bySrcEntries={bySrcEntries}
                    sumY={sumY}
                    yearParam={yearParam}
                    activeYear={activeYear}
                  />
                </div>
              </Card>
            </div>
            <div className="md:col-span-6 lg:col-span-4">
              <Card padding={5} height="100%">
                <div className="flex flex-col h-full">
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <Heading level={3} accessibilityLevel={2} weight="semibold">
                      Records
                    </Heading>
                    {paycheques.length ? (
                      <span className="text-[12px] text-[var(--color-text-secondary)]">
                        Since{' '}
                        {dateLabel(paycheques.at(-1)!.paid_on, {
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    ) : null}
                  </div>
                  {paycheques.length && bestEver && biggest ? (
                    <>
                      <dl className="grid gap-2.5 m-0">
                        <div className="rounded-[12px] bg-[var(--color-accent-soft)] px-4 py-3">
                          <dt className="text-[12px] font-medium text-[var(--color-text-accent)]">
                            All time
                          </dt>
                          <dd className="m-0 mt-1">
                            <span className="block num text-[26px] sm:text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-[var(--color-text-accent)] truncate">
                              {fmt(sumCents(paycheques))}
                            </span>
                            <span className="block text-[12px] text-[var(--color-text-secondary)] mt-1">
                              {plural(paycheques.length, 'paycheque')} across{' '}
                              {plural(yearlyTotals.totalYears, 'year')}
                            </span>
                          </dd>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div className="rounded-[12px] bg-[var(--color-background-muted)] px-3.5 py-2.5 min-w-0">
                            <dt className="text-[12px] text-[var(--color-text-secondary)]">
                              Best month ever
                            </dt>
                            <dd className="m-0 mt-1">
                              <span className="block num text-[20px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--color-text-primary)] truncate">
                                {fmt(bestEver[1])}
                              </span>
                              <span className="block text-[12px] text-[var(--color-text-secondary)] mt-0.5 truncate">
                                {monthLabel(bestEver[0])}
                              </span>
                            </dd>
                          </div>

                          <div className="rounded-[12px] bg-[var(--color-background-muted)] px-3.5 py-2.5 min-w-0">
                            <dt className="text-[12px] text-[var(--color-text-secondary)]">
                              Biggest deposit
                            </dt>
                            <dd className="m-0 mt-1">
                              <span className="block num text-[20px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--color-text-primary)] truncate">
                                {fmt(biggest.amount_cents)}
                              </span>
                              <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[var(--color-text-secondary)] min-w-0">
                                <span
                                  className="size-2 rounded-full bg-(--c) shrink-0 inline-block"
                                  style={
                                    { '--c': srcById(biggest.source_id).color } as CSSProperties
                                  }
                                />
                                <span className="truncate">{srcById(biggest.source_id).name}</span>
                              </span>
                            </dd>
                          </div>
                        </div>
                      </dl>

                      {yearlyTotals.rows.length > 0 ? (
                        <div className="mt-auto pt-3">
                          <div className="flex items-baseline justify-between gap-2 mb-2">
                            <span className="text-[12px] font-medium text-[var(--color-text-secondary)]">
                              By year
                            </span>
                            {yearlyTotals.totalYears > yearlyTotals.rows.length ? (
                              <span className="text-[12px] text-[var(--color-text-secondary)]">
                                Latest {yearlyTotals.rows.length} of {yearlyTotals.totalYears}
                              </span>
                            ) : null}
                          </div>
                          <ul className="list-none m-0 p-0 grid gap-2">
                            {yearlyTotals.rows.map(([, label, cents]) => {
                              const isBestYear =
                                yearlyTotals.totalYears > 1 && cents === yearlyTotals.maxCents;
                              const pct =
                                yearlyTotals.maxCents > 0
                                  ? Math.max(6, Math.round((cents / yearlyTotals.maxCents) * 100))
                                  : 0;
                              return (
                                <li key={label}>
                                  <div className="flex items-center justify-between gap-2 text-[13px]">
                                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-text-primary)]">
                                      <Link
                                        href={withYearQuery('/', label)}
                                        className="num payday-link"
                                        aria-label={`Show ${label}`}
                                      >
                                        {label}
                                      </Link>
                                      {isBestYear ? (
                                        <span className="text-[12px] font-medium px-1.5 py-0.5 rounded-[5px] bg-[var(--color-accent-soft)] text-[var(--color-text-accent)] leading-none">
                                          Best
                                        </span>
                                      ) : null}
                                    </span>
                                    <span
                                      className={`num font-semibold ${isBestYear
                                          ? 'text-[var(--color-text-accent)]'
                                          : 'text-[var(--color-text-primary)]'
                                        }`}
                                    >
                                      {fmt(cents)}
                                    </span>
                                  </div>
                                  <div className="h-1.5 w-full rounded-full bg-[var(--color-background-muted)] overflow-hidden mt-1">
                                    <div
                                      className={`h-full rounded-full ${isBestYear
                                          ? 'bg-[var(--color-accent)]'
                                          : 'bg-[var(--color-accent)]/40'
                                        }`}
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <p className="text-[var(--color-text-secondary)] text-sm">No paycheques yet.</p>
                  )}
                </div>
              </Card>
            </div>
          </div>

          <div className="mt-4">
            <Card padding={5}>
              <HStack hAlign="between" vAlign="center" gap={3} className="mb-3">
                <Heading level={3} accessibilityLevel={2} weight="semibold">
                  Latest paycheques
                </Heading>
                <Button
                  variant="secondary"
                  size="sm"
                  label="See all paycheques"
                  href={isAll ? '/paycheques?year=all' : `/paycheques?year=${activeYear}`}
                />
              </HStack>
              <LatestPaychequesList paycheques={inY.slice(0, 5)} sources={sources} />
            </Card>
          </div>
        </>
      ) : null}
    </section>
  );
}
