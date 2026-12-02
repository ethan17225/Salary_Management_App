'use client';

import type { CSSProperties } from 'react';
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
        Set a pay schedule on a source or log 3 paycheques to see upcoming dates.
      </Text>
    );
  }

  return (
    <ul className="list-none m-0 p-0 divide-y divide-[var(--color-border)]">
      {upcoming.map((u) => {
        const d = diffDays(today, u.next);
        const when =
          d > 1
            ? `in ${d} days`
            : d === 1
              ? 'tomorrow'
              : d === 0
                ? 'today'
                : `${plural(-d, 'day')} late`;
        const isDue = d <= 0;
        return (
          <li key={u.source.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
            <span
              className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
              style={{ '--c': u.source.color } as CSSProperties}
            />
            <span className="flex-1 min-w-0 grid">
              <span className="font-medium text-[14px] text-[var(--color-text-primary)] truncate">
                {u.source.name}
              </span>
              <span className="text-[13px] text-[var(--color-text-secondary)]">
                {dateLabel(u.next, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}{' '}
                ·{' '}
                <span className={isDue ? 'font-medium text-[var(--warn)]' : undefined}>
                  {when}
                </span>{' '}
                · every {u.gap}d
              </span>
            </span>
            <span className="num text-[13px] text-[var(--color-text-secondary)] hidden sm:inline">
              ≈ {fmt(u.amount)}
            </span>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              label="Log"
              onClick={() =>
                openPaychequeDialog(null, u.source.id, {
                  sourceId: u.source.id,
                  amountCents: Math.round(u.amount),
                  paidOn: u.next <= today ? u.next : today,
                })
              }
            />
          </li>
        );
      })}
    </ul>
  );
}
