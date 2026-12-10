'use client';

import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  type ChartDataset,
  type Plugin,
} from 'chart.js';
import { useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ResolvedThemeMode } from '@/app/providers';
import { useThemeMode } from '@/app/providers';
import { MONTHS, monthLabel, pad, withYearQuery } from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import type { Paycheque, Source } from '@/types/payday';

Chart.register(
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip
);

type ChartThemeTokens = {
  textPrimary: string;
  textSecondary: string;
  border: string;
  accent: string;
  surface: string;
  bodyFont: string;
};

const tokenCache = new Map<ResolvedThemeMode, ChartThemeTokens>();

function resolveCanvasColors(
  el: Element,
  entries: Array<[string, string]>
): string[] {
  const probe = document.createElement('span');
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  probe.style.pointerEvents = 'none';
  el.appendChild(probe);
  const resolved = entries.map(([cssVar, fallback]) => {
    probe.style.color = fallback;
    probe.style.color = `var(${cssVar}, ${fallback})`;
    return getComputedStyle(probe).color.trim() || fallback;
  });
  probe.remove();
  return resolved;
}

export function getChartThemeTokens(resolvedMode?: ResolvedThemeMode): ChartThemeTokens {
  if (resolvedMode) {
    const cached = tokenCache.get(resolvedMode);
    if (cached) return cached;
  }
  const el =
    document.querySelector('[data-astryx-theme]') ?? document.body ?? document.documentElement;
  const cs = getComputedStyle(el);
  const [textPrimary, textSecondary, border, accent, surface] = resolveCanvasColors(el, [
    ['--color-text-primary', '#1E252B'],
    ['--color-text-secondary', '#3E4A54'],
    ['--color-border', '#E2E6E9'],
    ['--color-accent', '#E85D3F'],
    ['--color-background-card', '#FFFFFF'],
  ]);
  const bodyFont =
    cs.getPropertyValue('--font-family-body').trim() || 'Inter, system-ui, sans-serif';
  const tokens = { textPrimary, textSecondary, border, accent, surface, bodyFont };
  if (resolvedMode) tokenCache.set(resolvedMode, tokens);
  return tokens;
}

export function configureChartDefaults(resolvedMode?: ResolvedThemeMode) {
  const tokens = getChartThemeTokens(resolvedMode);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  Chart.defaults.color = tokens.textSecondary;
  Chart.defaults.borderColor = tokens.border;
  Chart.defaults.maintainAspectRatio = false;
  Chart.defaults.font.family = tokens.bodyFont;
  if (Chart.defaults.animation) {
    Chart.defaults.animation.duration = reducedMotion ? 0 : 350;
  }
  return tokens;
}

export function getChartMonths(
  isAll: boolean,
  activeYear: 'all' | number,
  timelineMonths: string[]
): { monthKeys: string[]; monthLabels: string[] } {
  const monthKeys = isAll ? timelineMonths : MONTHS.map((_, m) => `${activeYear}-${pad(m + 1)}`);
  const monthLabels = isAll
    ? timelineMonths.map((ym) => `${MONTHS[+ym.slice(5, 7) - 1]} '${ym.slice(2, 4)}`)
    : [...MONTHS];
  return { monthKeys, monthLabels };
}

interface MonthlyChartProps {
  sources: Source[];
  inY: Paycheque[];
  bySrcEntries: [number, number][];
  isAll: boolean;
  activeYear: 'all' | number;
  timelineMonths: string[];
  goalsByYear?: Record<number, number>;
}

export function MonthlyIncomeChart({
  sources,
  inY,
  bySrcEntries,
  isAll,
  activeYear,
  timelineMonths,
  goalsByYear = {},
}: MonthlyChartProps) {
  const { formatDollars, shortCurrency } = useMoney();
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bySrc = useMemo(() => new Map(bySrcEntries), [bySrcEntries]);
  const { resolvedMode } = useThemeMode();
  const isDark = resolvedMode === 'dark';
  const monthsWithPay = useMemo(
    () => [...new Set(inY.map((p) => p.paid_on.slice(0, 7)))].sort(),
    [inY]
  );

  useEffect(() => {
    if (!canvasRef.current) return;
    const tokens = configureChartDefaults(resolvedMode);
    const used = sources.filter((s) => bySrc.has(s.id));
    const { monthKeys, monthLabels } = getChartMonths(isAll, activeYear, timelineMonths);

    const bySourceMonth = new Map<string, number>();
    for (const p of inY) {
      const key = `${p.source_id}:${p.paid_on.slice(0, 7)}`;
      bySourceMonth.set(key, (bySourceMonth.get(key) || 0) + p.amount_cents);
    }
    const monthTotals = monthKeys.map((ym) =>
      used.reduce((sum, s) => sum + (bySourceMonth.get(`${s.id}:${ym}`) || 0), 0)
    );

    const datasets: ChartDataset<'bar' | 'line', (number | null)[]>[] = used.map((s) => ({
      type: 'bar' as const,
      label: s.name,
      backgroundColor: s.color,
      borderRadius: 4,
      maxBarThickness: 46,
      stack: 'income',
      order: 2,
      data: monthKeys.map((ym) => (bySourceMonth.get(`${s.id}:${ym}`) || 0) / 100),
    }));

    const monthlyTargets: (number | null)[] = monthKeys.map((ym) => {
      const yrGoal = goalsByYear[Number(ym.slice(0, 4))] ?? 0;
      return yrGoal > 0 ? yrGoal / 1200 : null;
    });

    const goalSegments: Array<{ startIdx: number; endIdx: number; target: number }> = [];
    for (let i = 0; i < monthlyTargets.length; i++) {
      const t = monthlyTargets[i];
      if (t === null) continue;
      const last = goalSegments.at(-1);
      if (last && last.endIdx === i - 1 && last.target === t) {
        last.endIdx = i;
      } else {
        goalSegments.push({ startIdx: i, endIdx: i, target: t });
      }
    }

    const hasGoalLine = goalSegments.length > 0;
    const isUniformGoal =
      goalSegments.length === 1 &&
      goalSegments[0].startIdx === 0 &&
      goalSegments[0].endIdx === monthKeys.length - 1;
    const goalColor = isDark ? '#F2795E' : tokens.accent;

    if (hasGoalLine) {
      datasets.push({
        type: 'line' as const,
        label: isUniformGoal
          ? `Monthly goal (${formatDollars(goalSegments[0].target)})`
          : 'Monthly goal',
        data: monthlyTargets,
        stack: 'goal',
        borderColor: goalColor,
        backgroundColor: tokens.surface,
        borderDash: [6, 4],
        borderWidth: 2,
        pointStyle: 'line',
        pointRadius: 0,
        pointHoverRadius: 0,
        showLine: false,
        fill: false,
        order: 0,
      });
    }

    const monthlyGoalLinePlugin: Plugin<'bar' | 'line'> = {
      id: 'monthlyGoalLine',
      afterDatasetsDraw(chart) {
        if (!hasGoalLine) return;
        const goalIdx = chart.data.datasets.findIndex((d) => d.type === 'line');
        if (goalIdx < 0 || !chart.isDatasetVisible(goalIdx)) return;

        const { ctx, chartArea, scales } = chart;
        const xScale = scales.x;
        const yScale = scales.y;
        if (!xScale || !yScale) return;

        const count = monthKeys.length;
        const step =
          count > 1
            ? xScale.getPixelForValue(1) - xScale.getPixelForValue(0)
            : chartArea.right - chartArea.left;

        const resolved: Array<{
          xStart: number;
          xEnd: number;
          y: number;
          target: number;
          startIdx: number;
          endIdx: number;
        }> = [];
        for (const seg of goalSegments) {
          const rawY = yScale.getPixelForValue(seg.target);
          if (rawY === undefined || rawY < chartArea.top - 1 || rawY > chartArea.bottom + 1) {
            continue;
          }
          const y = Math.min(Math.max(rawY, chartArea.top), chartArea.bottom);
          const xStart =
            seg.startIdx === 0
              ? chartArea.left
              : xScale.getPixelForValue(seg.startIdx) - step / 2;
          const xEnd =
            seg.endIdx === count - 1
              ? chartArea.right
              : xScale.getPixelForValue(seg.endIdx) + step / 2;
          resolved.push({
            xStart: Math.max(chartArea.left, xStart),
            xEnd: Math.min(chartArea.right, xEnd),
            y,
            target: seg.target,
            startIdx: seg.startIdx,
            endIdx: seg.endIdx,
          });
        }
        if (!resolved.length) return;

        const strokeSegments = () => {
          ctx.beginPath();
          for (let i = 0; i < resolved.length; i++) {
            const seg = resolved[i];
            const prev = i > 0 ? resolved[i - 1] : null;
            if (prev && prev.endIdx + 1 === seg.startIdx) {
              ctx.moveTo(prev.xEnd, prev.y);
              ctx.lineTo(seg.xStart, seg.y);
            }
            ctx.moveTo(seg.xStart, seg.y);
            ctx.lineTo(seg.xEnd, seg.y);
          }
          ctx.stroke();
        };

        ctx.save();
        // Pass 1: card-surface halo separates dashed lines and step risers from bars and gridlines.
        ctx.strokeStyle = tokens.surface;
        ctx.lineWidth = 4;
        ctx.setLineDash([]);
        strokeSegments();

        // Pass 2: dashed goal segments and step risers.
        ctx.strokeStyle = goalColor;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        strokeSegments();

        // Pass 3: value pills on top so no line crosses a label.
        ctx.font = `600 11px ${tokens.bodyFont}`;
        const padX = 7;
        const pillH = 20;
        ctx.setLineDash([]);
        for (const seg of resolved) {
          const pillText = `Goal ${formatDollars(seg.target)}`;
          const pillW = ctx.measureText(pillText).width + padX * 2;
          if (seg.xEnd - seg.xStart < pillW + 8) continue;
          const pillX = Math.max(seg.xStart + 4, seg.xEnd - pillW - 6);
          const fitsAbove = seg.y - pillH - 6 >= chartArea.top;
          const pillY = fitsAbove
            ? seg.y - pillH - 5
            : Math.min(seg.y + 5, chartArea.bottom - pillH - 2);

          ctx.fillStyle = tokens.surface;
          ctx.strokeStyle = goalColor;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(pillX, pillY, pillW, pillH, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = goalColor;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(pillText, pillX + padX, pillY + pillH / 2 + 0.5);
        }
        ctx.restore();
      },
    };

    const chart = new Chart<'bar' | 'line', (number | null)[], string>(canvasRef.current, {
      type: 'bar',
      data: {
        labels: monthLabels,
        datasets,
      },
      plugins: [monthlyGoalLinePlugin],
      options: {
        interaction: { mode: 'index', intersect: false },
        onClick: (_evt, elements) => {
          const idx = elements[0]?.index;
          const ym = idx !== undefined ? monthKeys[idx] : undefined;
          if (ym && (monthTotals[idx] ?? 0) > 0) {
            router.push(`/paycheques?year=${ym.slice(0, 4)}&month=${ym.slice(5, 7)}`);
          }
        },
        onHover: (evt, elements) => {
          const target = evt.native?.target as HTMLElement | undefined;
          const idx = elements[0]?.index;
          if (target) {
            target.style.cursor =
              idx !== undefined && (monthTotals[idx] ?? 0) > 0 ? 'pointer' : 'default';
          }
        },
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: {
            stacked: true,
            border: { display: false },
            grid: {
              color: isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(30, 37, 43, 0.08)',
            },
            ticks: { callback: shortCurrency },
          },
        },
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 16 } },
          tooltip: {
            filter: (i) => i.raw !== null && Number(i.raw) > 0,
            callbacks: {
              label: (c) => ` ${c.dataset.label || c.label}: ${formatDollars(Number(c.raw))}`,
              footer: (items) => {
                const barItems = items.filter(
                  (i) => (i.dataset as { type?: string }).type !== 'line'
                );
                return barItems.length
                  ? `Total ${formatDollars(barItems.reduce((t, i) => t + Number(i.raw), 0))}`
                  : '';
              },
            },
          },
        },
      },
    });
    return () => chart.destroy();
  }, [sources, inY, bySrc, isAll, activeYear, timelineMonths, goalsByYear, resolvedMode, isDark, router, formatDollars, shortCurrency]);

  return (
    <div className="relative flex-1 min-h-[320px] w-full">
      <div className="absolute inset-0">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Stacked bar chart of income per month by source"
        />
      </div>
      <ul className="list-none m-0 p-0">
        {monthsWithPay.map((ym) => (
          <li key={ym}>
            <Link
              href={`/paycheques?year=${ym.slice(0, 4)}&month=${ym.slice(5, 7)}`}
              className="sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 focus:z-10 focus:rounded-[6px] focus:bg-[var(--color-background-surface)] focus:text-[var(--color-text-primary)] focus:outline-2 focus:outline-[var(--color-accent)] focus:px-2 focus:py-1 focus:text-[13px]"
            >
              {monthLabel(ym)} paycheques
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface CumulativeChartProps {
  paycheques: Paycheque[];
  inY: Paycheque[];
  isAll: boolean;
  isCur: boolean;
  activeYear: 'all' | number;
  timelineMonths: string[];
  today: string;
  goal?: number;
}

export function CumulativeIncomeChart({
  paycheques,
  inY,
  isAll,
  isCur,
  activeYear,
  timelineMonths,
  today,
  goal = 0,
}: CumulativeChartProps) {
  const { formatDollars, shortCurrency } = useMoney();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { resolvedMode } = useThemeMode();
  const isDark = resolvedMode === 'dark';

  useEffect(() => {
    if (!canvasRef.current) return;
    const tokens = configureChartDefaults(resolvedMode);
    const curMonth = today ? +today.slice(5, 7) - 1 : 11;
    const { monthLabels } = getChartMonths(isAll, activeYear, timelineMonths);

    const byMonthAll = new Map<string, number>();
    for (const p of paycheques) {
      const ym = p.paid_on.slice(0, 7);
      byMonthAll.set(ym, (byMonthAll.get(ym) || 0) + p.amount_cents);
    }

    const run = (yr: number, stop: number) => {
      let t = 0;
      return MONTHS.map((_, m) => {
        if (m > stop) return null;
        t += byMonthAll.get(`${yr}-${pad(m + 1)}`) || 0;
        return t / 100;
      });
    };

    let allRun = 0;
    const datasets: ChartDataset<'line', (number | null)[]>[] = isAll
      ? [
        {
          label: 'All-time cumulative',
          data: timelineMonths.map(
            (ym) => ((allRun += byMonthAll.get(ym) || 0), allRun / 100)
          ),
          borderColor: tokens.accent,
          backgroundColor: isDark ? 'rgba(242, 121, 94, 0.16)' : 'rgba(232, 93, 63, 0.12)',
          fill: true,
          tension: 0.3,
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 2.5,
        },
      ]
      : [
        {
          label: String(activeYear),
          data: run(activeYear as number, isCur ? curMonth : 11),
          borderColor: tokens.accent,
          backgroundColor: isDark ? 'rgba(242, 121, 94, 0.16)' : 'rgba(232, 93, 63, 0.12)',
          fill: true,
          tension: 0.3,
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 2.5,
        },
        {
          label: String((activeYear as number) - 1),
          data: run((activeYear as number) - 1, 11),
          borderColor: tokens.textSecondary,
          borderDash: [5, 4],
          tension: 0.3,
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 1.75,
        },
      ];

    if (!isAll && goal > 0) {
      datasets.push({
        label: `${activeYear} goal pace`,
        data: MONTHS.map((_, m) => (goal * (m + 1)) / 1200),
        borderColor: isDark ? 'rgba(242, 121, 94, 0.65)' : 'rgba(209, 73, 44, 0.60)',
        backgroundColor: 'transparent',
        fill: false,
        borderDash: [4, 4],
        tension: 0,
        pointRadius: 0,
        pointHoverRadius: 0,
        borderWidth: 1.5,
      });
    }

    const chart = new Chart<'line', (number | null)[], string>(canvasRef.current, {
      type: 'line',
      data: {
        labels: isAll ? monthLabels : [...MONTHS],
        datasets,
      },
      options: {
        interaction: { mode: 'index', intersect: false },
        scales: {
          x: { grid: { display: false } },
          y: { border: { display: false }, ticks: { callback: shortCurrency } },
        },
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 16 } },
          tooltip: {
            callbacks: {
              label: (c) => ` ${c.dataset.label || c.label}: ${formatDollars(Number(c.raw))}`,
            },
          },
        },
      },
    });
    return () => chart.destroy();
  }, [paycheques, inY, isAll, isCur, activeYear, timelineMonths, today, goal, resolvedMode, isDark, formatDollars, shortCurrency]);

  return (
    <div className="relative flex-1 min-h-[260px] w-full">
      <div className="absolute inset-0">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={
            isAll ? 'Cumulative income over time' : 'Running total compared with prior year'
          }
        />
      </div>
    </div>
  );
}

interface SplitChartProps {
  sources: Source[];
  bySrcEntries: [number, number][];
  sumY: number;
  yearParam?: string;
  activeYear?: number | 'all';
}

export function SourceSplitChart({
  sources,
  bySrcEntries,
  sumY,
  yearParam,
  activeYear,
}: SplitChartProps) {
  const { formatDollars } = useMoney();
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bySrc = useMemo(() => new Map(bySrcEntries), [bySrcEntries]);
  const { resolvedMode } = useThemeMode();
  const effectiveYearParam =
    yearParam ?? (activeYear != null && activeYear !== 'all' ? String(activeYear) : null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const tokens = configureChartDefaults(resolvedMode);
    const used = sources.filter((s) => bySrc.has(s.id));

    const chart = new Chart(canvasRef.current, {
      type: 'doughnut',
      data: {
        labels: used.map((s) => s.name),
        datasets: [
          {
            data: used.map((s) => (bySrc.get(s.id) || 0) / 100),
            backgroundColor: used.map((s) => s.color),
            borderColor: tokens.surface,
            borderWidth: 2,
          },
        ],
      },
      options: {
        cutout: '66%',
        onClick: (_evt, elements) => {
          const src = elements[0] ? used[elements[0].index] : undefined;
          if (src) router.push(withYearQuery(`/sources/${src.id}`, effectiveYearParam));
        },
        onHover: (evt, elements) => {
          const target = evt.native?.target as HTMLElement | undefined;
          if (target) target.style.cursor = elements.length ? 'pointer' : 'default';
        },
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 16 } },
          tooltip: {
            callbacks: {
              label: (c) =>
                ` ${formatDollars(Number(c.raw))} · ${sumY ? Math.round((Number(c.raw) * 10000) / sumY) : 0
                }%`,
            },
          },
        },
      },
    });
    return () => chart.destroy();
  }, [sources, bySrc, sumY, resolvedMode, router, effectiveYearParam, formatDollars]);

  return (
    <div className="relative flex-1 min-h-[260px] w-full">
      <div className="absolute inset-0">
        <canvas ref={canvasRef} role="img" aria-label="Share of income by source" />
      </div>
      <ul className="list-none m-0 p-0">
        {sources
          .filter((s) => bySrc.has(s.id))
          .map((s) => (
            <li key={s.id}>
              <Link
                href={withYearQuery(`/sources/${s.id}`, effectiveYearParam)}
                className="sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 focus:z-10 focus:rounded-[6px] focus:bg-[var(--color-background-surface)] focus:text-[var(--color-text-primary)] focus:outline-2 focus:outline-[var(--color-accent)] focus:px-2 focus:py-1 focus:text-[13px]"
              >
                {s.name} details
              </Link>
            </li>
          ))}
      </ul>
    </div>
  );
}
