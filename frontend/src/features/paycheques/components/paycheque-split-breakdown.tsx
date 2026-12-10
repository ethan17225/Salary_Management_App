'use client';

import type { CSSProperties } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import {
  allocateCentsLargestRemainder,
  rulesForSource,
  type AllocationRule,
} from '@/lib/allocation-engine';
import type { PaychequeTaxBreakdown } from '@/lib/tax-intelligence';
import { useMoney } from '@/lib/currency-context';
import type { Paycheque } from '@/types/payday';

interface PaychequeSplitBreakdownProps {
  paycheque: Paycheque;
  breakdown: PaychequeTaxBreakdown;
  allocations: AllocationRule[];
  copiedKey: string | null;
  onCopy: (key: string, cents: number, label: string) => Promise<void> | void;
}

export function PaychequeSplitBreakdown({
  paycheque,
  breakdown,
  allocations,
  copiedKey,
  onCopy,
}: PaychequeSplitBreakdownProps) {
  const { fmt } = useMoney();
  const hasSnapshots = Boolean(paycheque.splits && paycheque.splits.length > 0);

  if (hasSnapshots) {
    return (
      <div className="mt-2 grid gap-1.5 text-[12px] text-right">
        {paycheque.splits!.map((sp) => {
          const key = `${paycheque.id}:sp:${sp.id}`;
          const isReserve = sp.kind === 'tax_reserve';
          return (
            <span
              key={sp.id}
              className="inline-flex items-center justify-end gap-2 text-[var(--color-text-secondary)]"
            >
              <span>
                {!isReserve ? (
                  <span
                    className="size-[7px] rounded-full bg-(--c) shrink-0 inline-block mr-1"
                    style={{ '--c': sp.color } as CSSProperties}
                  />
                ) : null}
                {sp.label}:{' '}
                <strong className="num font-semibold text-[var(--color-text-primary)]">
                  {fmt(sp.amount_cents)}
                </strong>
              </span>
              {sp.completed_at ? <Badge variant="success" label="Moved" /> : null}
              <Button
                type="button"
                size="sm"
                variant="ghost"
                label={copiedKey === key ? 'Copied' : 'Copy'}
                aria-label={`Copy ${sp.label} amount ${fmt(sp.amount_cents)}`}
                onClick={() => void onCopy(key, sp.amount_cents, sp.label)}
              />
            </span>
          );
        })}
      </div>
    );
  }

  const fallback = allocateCentsLargestRemainder(
    breakdown.trueSpendableNetCents,
    rulesForSource(allocations, paycheque.source_id),
    breakdown.contractorTaxReserveCents
  );

  return (
    <div className="mt-2 grid gap-1.5 text-[12px] text-right">
      {breakdown.contractorTaxReserveCents > 0 ? (
        <span className="inline-flex items-center justify-end gap-2 text-[var(--color-text-secondary)]">
          <span>
            Tax reserve:{' '}
            <strong className="num font-semibold text-[var(--color-text-primary)]">
              {fmt(breakdown.contractorTaxReserveCents)}
            </strong>
          </span>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            label={copiedKey === `${paycheque.id}:reserve` ? 'Copied' : 'Copy'}
            aria-label={`Copy Tax reserve amount ${fmt(breakdown.contractorTaxReserveCents)}`}
            onClick={() =>
              void onCopy(
                `${paycheque.id}:reserve`,
                breakdown.contractorTaxReserveCents,
                'Tax reserve'
              )
            }
          />
        </span>
      ) : null}
      {fallback.buckets.map((bucket) => {
        const key = `${paycheque.id}:${bucket.rule_id}`;
        return (
          <span
            key={bucket.rule_id}
            className="inline-flex items-center justify-end gap-2 text-[var(--color-text-secondary)]"
          >
            <span>
              <span
                className="size-[7px] rounded-full bg-(--c) shrink-0 inline-block mr-1"
                style={{ '--c': bucket.color } as CSSProperties}
              />
              {bucket.name}:{' '}
              <strong className="num font-semibold text-[var(--color-text-primary)]">
                {fmt(bucket.allocated_cents)}
              </strong>
            </span>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              label={copiedKey === key ? 'Copied' : 'Copy'}
              aria-label={`Copy ${bucket.name} amount ${fmt(bucket.allocated_cents)}`}
              onClick={() => void onCopy(key, bucket.allocated_cents, bucket.name)}
            />
          </span>
        );
      })}
      <span className="text-[11px] text-[var(--color-text-secondary)]">
        Estimated with current rules
      </span>
    </div>
  );
}
