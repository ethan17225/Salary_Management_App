'use client';

import { Chart } from 'chart.js';
import { useEffect, useRef } from 'react';
import { useThemeMode } from '@/app/providers';
import {
  configureChartDefaults,
  getChartMonths,
} from '@/features/overview/components/overview-charts';
import { plural, sumCents } from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import type { Paycheque, Source } from '@/types/payday';

interface SourceIncomeChartProps {
  source: Source;
  srcPs: Paycheque[];
  srcIsAll: boolean;
  srcYear: 'all' | number;
  srcTimeline: string[];
}

export function SourceIncomeChart({
  source,
  srcPs,
  srcIsAll,
  srcYear,
  srcTimeline,
}: SourceIncomeChartProps) {
  const { formatDollars, shortCurrency } = useMoney();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { resolvedMode } = useThemeMode();

  useEffect(() => {
    if (!canvasRef.current) return;
    configureChartDefaults(resolvedMode);
    const { monthKeys, monthLabels } = getChartMonths(srcIsAll, srcYear, srcTimeline);
    const monthBuckets = monthKeys.map((ym) => srcPs.filter((p) => p.paid_on.startsWith(ym)));

    const chart = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: monthLabels,
        datasets: [
          {
            label: source.name,
            backgroundColor: source.color,
            borderRadius: 5,
            maxBarThickness: 44,
            data: monthBuckets.map((ps) => sumCents(ps) / 100),
          },
        ],
      },
      options: {
        interaction: { mode: 'index', intersect: false },
        scales: {
          x: { grid: { display: false } },
          y: { border: { display: false }, ticks: { callback: shortCurrency } },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (c) => ` ${formatDollars(Number(c.raw))}`,
              afterLabel: (c) => {
                const ps = monthBuckets[c.dataIndex] || [];
                if (!ps.length) return '';
                const h = ps.reduce((t, p) => t + (p.hours || 0), 0);
                return ` ${plural(ps.length, 'paycheque')}${h ? ` · ${+h.toFixed(2)} h` : ''}`;
              },
            },
          },
        },
      },
    });
    return () => chart.destroy();
  }, [source, srcPs, srcIsAll, srcYear, srcTimeline, resolvedMode, formatDollars, shortCurrency]);

  return (
    <div className="relative h-[320px]">
      <canvas ref={canvasRef} role="img" aria-label={`Monthly income chart for ${source.name}`} />
    </div>
  );
}
