'use client';

import { Suspense, useRef, useState, type KeyboardEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Tooltip } from '@astryxdesign/core/Tooltip';
import { cn, MONTHS, withYearQuery } from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import type { SparkItem, SparkYearSpan } from '../types/source-types';

function SourceSparklineInner({
  sourceName,
  href,
  items,
  yrs,
  max,
}: {
  sourceName: string;
  href?: string;
  items: SparkItem[];
  yrs: SparkYearSpan[];
  max: number;
}) {
  const { fmt } = useMoney();
  const router = useRouter();
  const searchParams = useSearchParams();
  const yearParam = searchParams.get('year');
  const targetHref = href ? withYearQuery(href, yearParam) : undefined;
  const [activeIdx, setActiveIdx] = useState(() => Math.max(0, items.length - 1));
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const clampedActiveIdx = items.length ? Math.min(activeIdx, items.length - 1) : 0;

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    if (!items.length) return;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % items.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + items.length) % items.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = items.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    setActiveIdx(nextIdx);
    buttonRefs.current[nextIdx]?.focus();
  }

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
        {items.map((it, idx) => {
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
                ref={(el) => {
                  buttonRefs.current[idx] = el;
                }}
                type="button"
                tabIndex={idx === clampedActiveIdx ? 0 : -1}
                onFocus={() => setActiveIdx(idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                onClick={() => {
                  if (targetHref && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                    router.push(targetHref);
                  }
                }}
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

export function SourceSparkline(props: {
  sourceName: string;
  href?: string;
  items: SparkItem[];
  yrs: SparkYearSpan[];
  max: number;
}) {
  return (
    <Suspense fallback={<div className="h-[92px]" aria-hidden="true" />}>
      <SourceSparklineInner {...props} />
    </Suspense>
  );
}
