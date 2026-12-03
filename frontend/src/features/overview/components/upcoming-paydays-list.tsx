'use client';

import type { CSSProperties } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Text } from '@astryxdesign/core/Text';
import { useDialogs } from '@/components/ui/dialog-provider';
import { dateLabel, diffDays, fmt, plural } from '@/lib/utils';
import type { UpcomingPayday } from '@/types/payday';

export function UpcomingPaydaysList({
  upcoming,
  today,
}: {
  upcoming: UpcomingPayday[];
  today: string;
}) {
  const { openPaychequeDialog } = useDialogs();

  if (!upcoming.length) {
    return (
      <Text as="p" type="supporting" color="secondary">
        Set a pay schedule on a source or add 3 paycheques to see upcoming dates.
      </Text>
    );
  }

  return (
    <ul className="list-none m-0 p-0 divide-y divide-[var(--color-border)]">
      {upcoming.map((u) => {
        const d = diffDays(today, u.next);
        const when =
          d > 1
            ? `In ${d} days`
            : d === 1
              ? 'Tomorrow'
              : d === 0
                ? 'Due today'
                : `${plural(-d, 'day')} late`;
        const isDue = d <= 0;
        return (
          <li key={u.source.id} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
                  style={{ '--c': u.source.color } as CSSProperties}
                />
                <span className="font-semibold text-[14px] text-[var(--color-text-primary)] truncate">
                  {u.source.name}
                </span>
              </span>
              <span className="shrink-0">
                <Badge variant={isDue ? 'warning' : 'neutral'} label={when} />
              </span>
            </div>
            <div className="flex items-end justify-between gap-3 mt-2">
              <div className="min-w-0">
                <div className="num text-[16px] font-semibold text-[var(--color-text-primary)] leading-tight">
                  ≈ {fmt(u.amount)}
                </div>
                <div className="num text-[12px] text-[var(--color-text-secondary)] mt-0.5 truncate">
                  {dateLabel(u.next, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}{' '}
                  · every {u.gap}d
                </div>
              </div>
              <span className="shrink-0">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  label="Add"
                  onClick={() =>
                    openPaychequeDialog(null, u.source.id, {
                      sourceId: u.source.id,
                      amountCents: Math.round(u.amount),
                      paidOn: u.next <= today ? u.next : today,
                    })
                  }
                />
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
