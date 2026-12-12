'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarIcon, CheckIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import { cn } from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';

export type YearOption = [value: string | number, label: string, totalCents: number];

interface YearDropdownProps {
  activeYear: string | number;
  options: YearOption[];
  ariaLabel?: string;
  paramName?: string;
}

export function YearDropdown({
  activeYear,
  options,
  ariaLabel = 'Select year',
  paramName = 'year',
}: YearDropdownProps) {
  const { fmt } = useMoney();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const listboxId = useId();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const displayValue = activeYear === 'all' ? 'All' : String(activeYear);
  const activeOption = options.find(([val]) => String(val) === String(activeYear));
  const activeSummary = activeOption ? `${activeOption[1]} · Net ${fmt(activeOption[2])}` : displayValue;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const idx = Math.max(
      0,
      options.findIndex(([val]) => String(val) === String(activeYear))
    );
    const raf = requestAnimationFrame(() => optionRefs.current[idx]?.focus());
    return () => cancelAnimationFrame(raf);
  }, [open, activeYear, options]);

  const handleSelect = (val: string | number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set(paramName, String(val));
    // ponytail: pushState + client-side year slicing avoids Next 15's aliased loading.tsx Suspense transition stall on search-param changes.
    window.history.pushState(null, '', `${pathname}?${params.toString()}`);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    const items = optionRefs.current.filter(Boolean) as HTMLButtonElement[];
    const idx = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(idx + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div className="relative" ref={rootRef} onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        className={cn(
          'inline-flex items-center gap-2 min-h-[36px] [@media(pointer:coarse)]:min-h-[44px] px-3 rounded-[var(--radius-element,10px)] border bg-[var(--surface-1)] text-[var(--text-primary)] font-medium text-[14px] cursor-pointer transition-[colors,transform] duration-150 motion-safe:active:scale-[0.98] whitespace-nowrap',
          open
            ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/15'
            : 'border-[var(--border-strong)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--surface-2)]'
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={`Year: ${activeSummary}`}
        onClick={() => setOpen((o) => !o)}
      >
        <CalendarIcon className="size-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
        <span className="num">{displayValue}</span>
        <ChevronDownIcon
          className={cn(
            'size-3.5 text-[var(--text-muted)] shrink-0 transition-transform duration-150',
            open && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.ul
            key="year-dropdown-list"
            id={listboxId}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className="absolute top-[calc(100%+6px)] left-0 sm:left-auto sm:right-0 min-w-[232px] max-w-[calc(100vw-2rem)] z-30 m-0 p-1.5 list-none bg-[var(--surface-popover)] text-[var(--text-primary)] border border-[var(--border-strong)] rounded-[var(--radius-container,12px)] shadow-lg origin-top"
            role="listbox"
            aria-label={ariaLabel}
          >
            {options.map(([val, label, tot], i) => {
              const selected = String(activeYear) === String(val);
              return (
                <li key={val} role="none">
                  <button
                    ref={(el) => {
                      optionRefs.current[i] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={cn(
                      'w-full min-h-[38px] [@media(pointer:coarse)]:min-h-[44px] py-1.5 px-2.5 rounded-[8px] flex items-center gap-2 cursor-pointer font-medium text-[14px] text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:-outline-offset-2',
                      selected
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                        : 'text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--surface-2)]'
                    )}
                    onClick={() => handleSelect(val)}
                  >
                    <CheckIcon
                      className={cn(
                        'size-4 text-[var(--accent-text)] shrink-0',
                        selected ? 'opacity-100' : 'opacity-0'
                      )}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                    <span
                      className={cn(
                        'num ml-auto text-[13px] font-normal',
                        selected
                          ? 'text-[var(--accent-text)]'
                          : 'text-[var(--text-muted)]'
                      )}
                    >
                      Net {fmt(tot)}
                    </span>
                  </button>
                </li>
              );
            })}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
