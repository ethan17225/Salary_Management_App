'use client';

import { Tooltip } from '@astryxdesign/core/Tooltip';
import { cn, fmt, MONTHS } from '@/lib/utils';
import type { SparkItem, SparkYearSpan } from '../types/source-types';

export function SourceSparkline({
  sourceName,
  items,
  yrs,
  max,
}: {
  sourceName: string;
  items: SparkItem[];
  yrs: SparkYearSpan[];
  max: number;
}) {
  return (
    <div>
      <div className="flex justify-between text-[12px] text-[var(--color-text-secondary)] mb-2">
        <span>Last 12 months</span>
        <span className="num">{yrs.map((g) => g.y).join(' – ')}</span>
      </div>
      <div
        className="relative z-10 grid grid-cols-12 gap-x-1"
        role="group"
        aria-label={`Last 12 months income for ${sourceName}`}
      >
        {items.map((it) => {
          const tipLabel = `${MONTHS[it.m - 1]} ${it.y}: ${fmt(it.v)}`;
          return (
            <Tooltip
              key={it.k}
              content={tipLabel}
              placement="above"
              touchTrigger="tap"
              delay={120}
            >
              <button
                type="button"
                className="group/col relative grid gap-[5px] justify-items-center w-full p-0 border-0 bg-transparent cursor-pointer rounded-[4px] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] focus-visible:outline-offset-1"
                aria-label={tipLabel}
              >
                <span className="w-full h-12 flex items-end rounded-[3px] transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover/col:bg-[var(--color-background-muted)]">
                  <span
                    className={cn(
                      'w-full rounded-[3px] block',
                      it.v ? 'bg-(--c)' : 'bg-[var(--color-border-emphasized)]'
                    )}
                    style={{
                      height: it.v ? `${Math.max(8, (it.v / max) * 100)}%` : '3px',
                    }}
                  />
                </span>
                <span className="num text-[11px] leading-none text-[var(--color-text-secondary)] group-hover/col:text-[var(--color-text-primary)] group-hover/col:font-medium">
                  {it.m}
                </span>
              </button>
            </Tooltip>
          );
        })}
      </div>
      <div
        className="num grid grid-cols-12 gap-x-1 mt-[5px] text-[11px] leading-[1.2] text-[var(--color-text-secondary)]"
        aria-hidden="true"
      >
        {yrs.map((g) => (
          <span
            key={g.y}
            className="border-t border-[var(--color-border)] pt-1 text-center"
            style={{ gridColumn: `span ${g.span}` }}
          >
            {g.y}
          </span>
        ))}
      </div>
    </div>
  );
}
