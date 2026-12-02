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
} from 'chart.js';
import { useEffect, useMemo, useRef } from 'react';
import { useThemeMode } from '@/app/providers';
import { formatDollars, MONTHS, pad, shortCurrency } from '@/lib/utils';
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

export function getChartThemeTokens() {
  const el = document.querySelector('[data-astryx-theme]') ?? document.documentElement;
  const cs = getComputedStyle(el);
  const textSecondary = cs.getPropertyValue('--color-text-secondary').trim() || '#3c494f';
  const border = cs.getPropertyValue('--color-border').trim() || 'rgba(0, 0, 0, 0.08)';
  const accent = cs.getPropertyValue('--color-accent').trim() || '#0d7480';
  const surface = cs.getPropertyValue('--color-background-card').trim() || '#ffffff';
  const bodyFont =
    cs.getPropertyValue('--font-family-body').trim() || 'Inter, system-ui, sans-serif';
  return { textSecondary, border, accent, surface, bodyFont };
}

export function configureChartDefaults() {
  const tokens = getChartThemeTokens();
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
  goal?: number;
}

export function MonthlyIncomeChart({
  sources,
  inY,
  bySrcEntries,
  isAll,
  activeYear,
  timelineMonths,
  goal = 0,
}: MonthlyChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bySrc = useMemo(() => new Map(bySrcEntries), [bySrcEntries]);
  const { mode } = useThemeMode();

  useEffect(() => {
    if (!canvasRef.current) return;
    const tokens = configureChartDefaults();
    const used = sources.filter((s) => bySrc.has(s.id));
    const { monthKeys, monthLabels } = getChartMonths(isAll, activeYear, timelineMonths);

    const bySourceMonth = new Map<string, number>();
    for (const p of inY) {
      const key = `${p.source_id}:${p.paid_on.slice(0, 7)}`;
      bySourceMonth.set(key, (bySourceMonth.get(key) || 0) + p.amount_cents);
    }

    const datasets: ChartDataset<'bar' | 'line', number[]>[] = used.map((s) => ({
      type: 'bar' as const,
      label: s.name,
      backgroundColor: s.color,
      borderRadius: 4,
      maxBarThickness: 46,
      stack: 'income',
      data: monthKeys.map((ym) => (bySourceMonth.get(`${s.id}:${ym}`) || 0) / 100),
    }));

    if (!isAll && goal > 0) {
      const monthlyTarget = goal / 1200;
      datasets.push({
        type: 'line' as const,
        label: `Monthly goal (${formatDollars(monthlyTarget)})`,
        data: monthLabels.map(() => monthlyTarget),
        borderColor: tokens.accent,
        borderDash: [6, 4],
        borderWidth: 1.5,
        pointRadius: 0,
        pointHoverRadius: 0,
        fill: false,
        order: 0,
      });
    }

    const chart = new Chart<'bar' | 'line', number[], string>(canvasRef.current, {
      type: 'bar',
      data: {
        labels: monthLabels,
        datasets,
      },
      options: {
        interaction: { mode: 'index', intersect: false },
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: { stacked: true, border: { display: false }, ticks: { callback: shortCurrency } },
        },
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 16 } },
          tooltip: {
            filter: (i) => Number(i.raw) > 0,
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
  }, [sources, inY, bySrc, isAll, activeYear, timelineMonths, goal, mode]);

  return (
    <div className="relative h-[320px]">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Stacked bar chart of income per month by source"
      />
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { mode } = useThemeMode();

  useEffect(() => {
    if (!canvasRef.current) return;
    const tokens = configureChartDefaults();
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
            backgroundColor: 'rgba(13, 116, 128, 0.10)',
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
            backgroundColor: 'rgba(13, 116, 128, 0.10)',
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
        borderColor: 'rgba(13, 116, 128, 0.55)',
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
  }, [paycheques, inY, isAll, isCur, activeYear, timelineMonths, today, goal, mode]);

  return (
    <div className="relative h-[260px]">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={
          isAll ? 'Cumulative income over time' : 'Running total compared with prior year'
        }
      />
    </div>
  );
}

interface SplitChartProps {
  sources: Source[];
  bySrcEntries: [number, number][];
  sumY: number;
}

export function SourceSplitChart({ sources, bySrcEntries, sumY }: SplitChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bySrc = useMemo(() => new Map(bySrcEntries), [bySrcEntries]);
  const { mode } = useThemeMode();

  useEffect(() => {
    if (!canvasRef.current) return;
    const tokens = configureChartDefaults();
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
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 16 } },
          tooltip: {
            callbacks: {
              label: (c) =>
                ` ${formatDollars(Number(c.raw))} · ${
                  sumY ? Math.round((Number(c.raw) * 10000) / sumY) : 0
                }%`,
            },
          },
        },
      },
    });
    return () => chart.destroy();
  }, [sources, bySrc, sumY, mode]);

  return (
    <div className="relative h-[260px]">
      <canvas ref={canvasRef} role="img" aria-label="Share of income by source" />
    </div>
  );
}
