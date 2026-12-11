import { diffDays, resolveYearFilter, sumCents } from '@/lib/utils';
import type { Paycheque } from '@/types/payday';
import type { OverviewData } from '../types/overview-types';

const GOAL_YEAR_KEY_RE = /^goal_cents:(\d{4})$/;

/** Parses per-year `goal_cents:<YYYY>` settings with fallback for legacy `goal_cents`. */
export function parseGoalsByYear(
  settings: Record<string, string | undefined>,
  curYear: number
): Record<number, number> {
  const out: Record<number, number> = {};
  for (const [key, raw] of Object.entries(settings)) {
    const match = GOAL_YEAR_KEY_RE.exec(key);
    if (!match || !raw) continue;
    const yr = Number(match[1]);
    const cents = Number(raw);
    if (Number.isFinite(cents) && cents > 0) {
      out[yr] = Math.round(cents);
    }
  }
  const legacy = Number(settings.goal_cents || 0);
  if (Number.isFinite(legacy) && legacy > 0 && out[curYear] === undefined) {
    out[curYear] = Math.round(legacy);
  }
  return out;
}

/** Computes the year-scoped overview metrics from the full paycheque list. */
export function computeOverviewYearSlice(
  paycheques: Paycheque[],
  goalsByYear: Record<number, number>,
  yearParam?: string,
  todayOverride?: string
): Pick<
  OverviewData,
  | 'today'
  | 'curYear'
  | 'activeYear'
  | 'isAll'
  | 'isCur'
  | 'inY'
  | 'sumY'
  | 'bySrcEntries'
  | 'prevTotal'
  | 'prevPct'
  | 'paidYearCount'
  | 'activeMonths'
  | 'bestPeriodMonth'
  | 'topSrc'
  | 'goal'
  | 'goalYears'
  | 'goalYear'
  | 'goalSum'
  | 'goalIsCur'
  | 'goalPct'
  | 'daysInYr'
  | 'daysDone'
  | 'goalLeft'
  | 'monthsLeft'
  | 'yearOptions'
> {
  const { today, curYear, activeYear, isAll, inY, yearOptions: baseYearOptions } =
    resolveYearFilter(paycheques, yearParam, false, todayOverride);
  const isCur = !isAll && activeYear === curYear;
  const sumY = sumCents(inY);

  const bySrc = new Map<number, number>();
  inY.forEach((p) => bySrc.set(p.source_id, (bySrc.get(p.source_id) || 0) + p.amount_cents));

  const cutoff = isCur
    ? `${(activeYear as number) - 1}-${today.slice(5)}`
    : `${(activeYear as number) - 1}-12-31`;
  const prevTotal = isAll
    ? 0
    : sumCents(
        paycheques.filter(
          (p) => p.paid_on.startsWith(`${(activeYear as number) - 1}-`) && p.paid_on <= cutoff
        )
      );
  const prevPct = prevTotal ? ((sumY - prevTotal) / prevTotal) * 100 : null;
  const paidYearCount = new Set(inY.map((p) => p.paid_on.slice(0, 4))).size;

  const periodMonths = new Map<string, number>();
  inY.forEach((p) => {
    const ym = p.paid_on.slice(0, 7);
    periodMonths.set(ym, (periodMonths.get(ym) || 0) + p.amount_cents);
  });
  const activeMonths = periodMonths.size;
  const bestPeriodMonth = [...periodMonths].sort((a, b) => b[1] - a[1])[0] ?? null;
  const topSrc = [...bySrc].sort((a, b) => b[1] - a[1])[0] ?? null;

  const goalYears = Object.entries(goalsByYear)
    .filter(([, cents]) => cents > 0)
    .map(([y]) => Number(y))
    .sort((a, b) => a - b);

  // Merge goal-only years (no paycheques yet) into the dropdown options sorted descending.
  const existingYearNums = new Set(
    baseYearOptions.map(([v]) => v).filter((v): v is number => typeof v === 'number')
  );
  const extraYearOptions = goalYears
    .filter((y) => !existingYearNums.has(y))
    .map((y): [number, string, number] => [y, String(y), 0]);
  const numericOptions = [...baseYearOptions.slice(1), ...extraYearOptions].sort(
    (a, b) => (b[0] as number) - (a[0] as number)
  );
  const yearOptions = [baseYearOptions[0], ...numericOptions];

  const goalYear: 'all' | number = isAll ? 'all' : (activeYear as number);
  const goal = isAll
    ? goalYears.reduce((sum, y) => sum + goalsByYear[y], 0)
    : (goalsByYear[goalYear as number] ?? 0);
  const goalYearSet = isAll ? new Set(goalYears) : null;
  const goalSum = isAll
    ? inY.reduce(
        (sum, p) => (goalYearSet!.has(Number(p.paid_on.slice(0, 4))) ? sum + p.amount_cents : sum),
        0
      )
    : sumY;
  const goalIsCur = !isAll && goalYear === curYear;
  const goalPct = goal > 0 ? (goalSum / goal) * 100 : 0;
  const daysInYr = isAll ? 365 : diffDays(`${goalYear}-01-01`, `${(goalYear as number) + 1}-01-01`);
  const daysDone = isAll ? 365 : goalIsCur ? diffDays(`${goalYear}-01-01`, today) + 1 : daysInYr;
  const goalLeft = goal - goalSum;
  const monthsLeft = isAll ? 0 : (daysInYr - daysDone) / 30.44;

  return {
    today,
    curYear,
    activeYear,
    isAll,
    isCur,
    inY,
    sumY,
    bySrcEntries: [...bySrc.entries()],
    prevTotal,
    prevPct,
    paidYearCount,
    activeMonths,
    bestPeriodMonth,
    topSrc,
    goal,
    goalYears,
    goalYear,
    goalSum,
    goalIsCur,
    goalPct,
    daysInYr,
    daysDone,
    goalLeft,
    monthsLeft,
    yearOptions,
  };
}
