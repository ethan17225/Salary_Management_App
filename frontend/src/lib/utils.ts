import type { Paycheque, Source, SourceKind, UpcomingPayday, UserRole } from '@/types/payday';
import type { YearOption } from '@/components/ui/year-dropdown';

export const cn = (...inputs: (string | false | null | undefined)[]): string =>
  inputs.filter(Boolean).join(' ');

export const CURRENCIES = ['CAD', 'USD', 'EUR', 'GBP', 'AUD'] as const;
export type Currency = (typeof CURRENCIES)[number];

const CURRENCY_LOCALE: Record<Currency, string> = {
  CAD: 'en-CA',
  USD: 'en-US',
  EUR: 'en-IE',
  GBP: 'en-GB',
  AUD: 'en-AU',
};

export interface Money {
  symbol: string;
  fmt: (cents: number) => string;
  formatDollars: (dollars: number) => string;
  shortCurrency: (val: number | string) => string;
}

export const toCurrency = (value: unknown): Currency =>
  CURRENCIES.includes(value as Currency) ? (value as Currency) : 'CAD';

const moneyCache = new Map<Currency, Money>();

/** Display-only formatting; stored cents are never converted. */
export function moneyFormatter(currency: Currency = 'CAD'): Money {
  const cached = moneyCache.get(currency);
  if (cached) return cached;
  const nf = new Intl.NumberFormat(CURRENCY_LOCALE[currency], { style: 'currency', currency });
  const symbol = nf.formatToParts(0).find((p) => p.type === 'currency')?.value ?? '$';
  const money: Money = {
    symbol,
    fmt: (cents) => nf.format(cents / 100),
    formatDollars: (dollars) => nf.format(dollars),
    shortCurrency: (val) => {
      const v = Number(val);
      const sign = v < 0 ? '-' : '';
      const abs = Math.abs(v);
      return abs >= 1000
        ? `${sign}${symbol}${(abs / 1000).toFixed(abs >= 10000 ? 0 : 1)}k`
        : `${sign}${symbol}${Math.round(abs)}`;
    },
  };
  moneyCache.set(currency, money);
  return money;
}

export const { fmt, formatDollars, shortCurrency } = moneyFormatter('CAD');

export const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const KIND_LABELS: Record<SourceKind, string> = {
  job: 'Job',
  government: 'Government',
  other: 'Other',
};

export const SOURCE_COLORS = [
  '#E85D3F',
  '#2B343B',
  '#2563EB',
  '#16A34A',
  '#D97706',
  '#0D9488',
  '#BE123C',
  '#64748B',
] as const;

export const pad = (n: number): string => String(n).padStart(2, '0');

export const iso = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function subtractDaysIso(isoDate: string, days: number): string {
  const base = /^\d{4}-\d{2}-\d{2}$/.test(isoDate)
    ? new Date(`${isoDate}T00:00:00Z`)
    : new Date();
  base.setUTCDate(base.getUTCDate() - days);
  return base.toISOString().slice(0, 10);
}

function formatIsoInZone(now: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const year = parts.find((p) => p.type === 'year')?.value ?? '';
  const month = parts.find((p) => p.type === 'month')?.value ?? '';
  const day = parts.find((p) => p.type === 'day')?.value ?? '';
  return `${year}-${month}-${day}`;
}

export function todayIso(tz?: string | null, now: Date = new Date()): string {
  const candidate = tz?.trim();
  if (candidate) {
    try {
      return formatIsoInZone(now, candidate);
    } catch {
      // Invalid or unsupported IANA zone falls back to UTC.
    }
  }
  return formatIsoInZone(now, 'UTC');
}

export const parseDate = (s: string): Date =>
  new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));

export const addDays = (s: string, n: number): string => {
  const d = parseDate(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};

export const diffDays = (a: string, b: string): number =>
  Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 864e5);

export const dateLabel = (
  s: string,
  opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }
): string => parseDate(s).toLocaleDateString('en-CA', opts);

export function localDateLabel(
  isoTimestamp: string,
  opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }
): string {
  const d = new Date(isoTimestamp);
  if (Number.isNaN(d.getTime())) return dateLabel(isoTimestamp.slice(0, 10), opts);
  return d.toLocaleDateString('en-CA', opts);
}

export const monthLabel = (ym: string): string =>
  dateLabel(`${ym}-01`, { month: 'long', year: 'numeric' });

export const sumCents = (ps: Pick<Paycheque, 'amount_cents'>[]): number =>
  ps.reduce((total, p) => total + p.amount_cents, 0);

export const median = (values: number[]): number => {
  if (!values.length) return 0;
  const sorted = values.toSorted((x, y) => x - y);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

export const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;

const UTC_DATE_FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

export function formatUtcTimestamp(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return `${UTC_DATE_FMT.format(parsed)} UTC`;
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(ms >= 10000 ? 1 : 2)} s`;
}

export function withYearQuery(href: string, yearParam?: string | null): string {
  if (!yearParam) return href;
  const sep = href.includes('?') ? '&' : '?';
  return `${href}${sep}year=${encodeURIComponent(yearParam)}`;
}

export function roleBadge(role: UserRole): {
  variant: 'orange' | 'teal' | 'neutral';
  label: string;
} {
  if (role === 'ADMIN') return { variant: 'orange', label: 'Admin' };
  if (role === 'DEVELOPER') return { variant: 'teal', label: 'Developer' };
  return { variant: 'neutral', label: 'User' };
}

const MONEY_QUERY_RE = /^\d+(?:\.\d{0,2})?$/;

export function matchesPaychequeSearch(
  p: Pick<
    Paycheque,
    | 'paid_on'
    | 'amount_cents'
    | 'gross_cents'
    | 'tax_cents'
    | 'deductions_cents'
    | 'reimbursement_cents'
    | 'note'
  >,
  sourceName: string,
  query: string
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const moneyStrings = [
    p.amount_cents,
    p.gross_cents,
    p.tax_cents,
    p.deductions_cents,
    p.reimbursement_cents,
  ]
    .filter((c): c is number => typeof c === 'number')
    .map((c) => (c / 100).toFixed(2));
  const haystack = `${sourceName} ${p.note ?? ''} ${p.paid_on} ${moneyStrings.join(' ')}`.toLowerCase();
  if (haystack.includes(q)) return true;
  const numQ = q.replace(/[$€£,\s]/g, '');
  if (MONEY_QUERY_RE.test(numQ)) {
    return moneyStrings.some((m) => m.includes(numQ));
  }
  return false;
}

function addMonthsClamped(s: string, months: number): string {
  const d = parseDate(s);
  const day = d.getDate();
  const targetMonth = d.getMonth() + months;
  const lastDayOfTarget = new Date(d.getFullYear(), targetMonth + 1, 0).getDate();
  return iso(new Date(d.getFullYear(), targetMonth, Math.min(day, lastDayOfTarget)));
}

function nextSemimonthly(last: string, ps: Paycheque[]): string {
  const d = parseDate(last);
  const y = d.getFullYear();
  const m = d.getMonth();
  const day = d.getDate();
  const usesFirstOfMonth = ps.slice(-4).some((p) => Number(p.paid_on.slice(8, 10)) <= 5);
  // Treat paydays up to 3 days early before the 15th (e.g. Fri Nov 13) as that mid-month anchor.
  if (day < 12) return iso(new Date(y, m, 15));
  if (day <= 20) {
    return usesFirstOfMonth ? iso(new Date(y, m + 1, 1)) : iso(new Date(y, m + 1, 0));
  }
  return iso(new Date(y, m + 1, 15));
}

export function advancePayDate(
  paidOn: string,
  schedule: Source['pay_schedule'],
  recentPaycheques: Paycheque[] = []
): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paidOn)) return null;
  if (schedule === 'weekly') return addDays(paidOn, 7);
  if (schedule === 'biweekly') return addDays(paidOn, 14);
  if (schedule === 'semimonthly') return nextSemimonthly(paidOn, recentPaycheques);
  if (schedule === 'monthly') return addMonthsClamped(paidOn, 1);
  return null;
}

// ponytail: median-gap fallback for 'auto'; explicit pay_schedule handles 1-cheque cold start & irregular sources.
export function computeUpcomingPaydays(
  sources: Source[],
  paycheques: Paycheque[],
  today: string
): UpcomingPayday[] {
  if (!today) return [];
  return sources
    .filter((s) => !s.archived)
    .map((source) => {
      const schedule = source.pay_schedule ?? 'auto';
      if (schedule === 'irregular') return null;

      const ps = paycheques
        .filter((p) => p.source_id === source.id)
        .toSorted((a, b) => (a.paid_on < b.paid_on ? -1 : a.paid_on > b.paid_on ? 1 : a.id - b.id));
      if (schedule === 'auto') {
        if (ps.length < 3) return null;
        const recent = ps.slice(-7);
        const positiveGaps = recent
          .slice(1)
          .map((p, i) => diffDays(recent[i].paid_on, p.paid_on))
          .filter((g) => g > 0);
        if (!positiveGaps.length) return null;
        const gap = Math.round(median(positiveGaps));
        const last = ps.at(-1)!.paid_on;
        const next = addDays(last, gap);
        if (gap < 1 || diffDays(next, today) > gap * 3) return null;
        return {
          source,
          gap,
          next,
          amount: median(ps.slice(-4).map((p) => p.amount_cents)),
        };
      }

      if (ps.length < 1) return null;
      const last = ps.at(-1)!.paid_on;
      const next = advancePayDate(last, schedule, ps);
      if (!next) return null;
      const gap = Math.max(1, diffDays(last, next));
      if (diffDays(next, today) > gap * 3) return null;

      return {
        source,
        gap,
        next,
        amount: median(ps.slice(-4).map((p) => p.amount_cents)),
      };
    })
    .filter((item): item is UpcomingPayday => item !== null)
    .sort((a, b) => (a.next < b.next ? -1 : 1));
}

export function buildTimelineMonths(paycheques: Paycheque[], fallbackYear: number): string[] {
  if (!paycheques.length) {
    return MONTHS.map((_, m) => `${fallbackYear}-${pad(m + 1)}`);
  }
  const [sy, sm] = paycheques.at(-1)!.paid_on.slice(0, 7).split('-').map(Number);
  const [ey, em] = paycheques[0].paid_on.slice(0, 7).split('-').map(Number);
  const out: string[] = [];
  for (let y = sy, m = sm; y < ey || (y === ey && m <= em); m === 12 ? (y++, (m = 1)) : m++) {
    out.push(`${y}-${pad(m)}`);
  }
  return out;
}

export function resolveYearFilter(
  paycheques: Paycheque[],
  yearParam?: string,
  defaultAll = false,
  todayOverride?: string
): {
  today: string;
  curYear: number;
  years: number[];
  activeYear: 'all' | number;
  isAll: boolean;
  inY: Paycheque[];
  yearOptions: YearOption[];
} {
  const today = todayOverride || iso(new Date());
  const curYear = +today.slice(0, 4);
  const ys = new Set(paycheques.map((p) => +p.paid_on.slice(0, 4)));
  if (!defaultAll || !ys.size) ys.add(curYear);
  const years = [...ys].sort((a, b) => b - a);

  let activeYear: 'all' | number = defaultAll ? 'all' : curYear;
  // No year picked and nothing this year yet: land on the latest year that has pay.
  if (
    !yearParam &&
    !defaultAll &&
    paycheques.length > 0 &&
    !paycheques.some((p) => p.paid_on.startsWith(`${curYear}-`))
  ) {
    activeYear = paycheques.reduce((max, p) => Math.max(max, +p.paid_on.slice(0, 4)), 0);
  }
  if (yearParam === 'all') {
    activeYear = 'all';
  } else if (yearParam && /^\d{4}$/.test(yearParam)) {
    activeYear = Number(yearParam);
  }

  const isAll = activeYear === 'all';
  const inY = isAll
    ? paycheques
    : paycheques.filter((p) => p.paid_on.startsWith(`${activeYear}-`));

  const yearOptions: YearOption[] = [
    ['all', 'All', sumCents(paycheques)],
    ...years.map(
      (y): YearOption => [
        y,
        String(y),
        sumCents(paycheques.filter((p) => p.paid_on.startsWith(`${y}-`))),
      ]
    ),
  ];

  return { today, curYear, years, activeYear, isAll, inY, yearOptions };
}

function legacyCopyText(text: string): boolean {
  if (typeof document === 'undefined') return false;
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return legacyCopyText(text);
  }
}

/** Last year's paycheques to compare with: same date range when `year` is the current year. */
export function previousYearSlice<T extends { paid_on: string }>(
  paycheques: T[],
  year: number,
  today: string
): T[] {
  const isCurrent = +today.slice(0, 4) === year;
  const cutoff = isCurrent ? `${year - 1}-${today.slice(5)}` : `${year - 1}-12-31`;
  return paycheques.filter((p) => p.paid_on.startsWith(`${year - 1}-`) && p.paid_on <= cutoff);
}

/** "▲ 2.1 pts vs 2025" for basis-point rates; null when there's nothing to compare. */
export function ratePointsDelta(curBps: number, prevBps: number | null, prevYear: number) {
  if (prevBps === null) return null;
  const pts = (curBps - prevBps) / 100;
  return `${pts >= 0 ? '▲' : '▼'} ${Math.abs(pts).toFixed(1)} pts vs ${prevYear}`;
}
