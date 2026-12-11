import { Fragment } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { PageHeader } from '@/components/layout/page-header';
import { computeAggregateTaxSummary } from '@/lib/tax-intelligence';
import { dateLabel, KIND_LABELS, moneyFormatter, type Currency } from '@/lib/utils';
import { SourceCardShell } from './source-card';
import { AddSourceButton } from './source-detail-actions';
import { SourceSparkline } from './source-sparkline';
import type { SourceCardSummary } from '../types/source-types';

export function SourceGrid({
  summaries,
  currency = 'CAD',
}: {
  summaries: SourceCardSummary[];
  currency?: Currency;
}) {
  const { fmt } = moneyFormatter(currency);
  return (
    <section>
      <PageHeader
        title="Income sources"
        subtitle="Jobs, freelance contracts, benefits, and other payers"
        actions={<AddSourceButton />}
      />

      {summaries.length ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {summaries.map(({ source: s, paycheques: ps, totalCents, timedHours, timedCents, spark }) => {
            const taxSum = computeAggregateTaxSummary(ps, new Map([[s.id, s]]));
            return (
              <SourceCardShell key={s.id} source={s}>
                <HStack gap={2} vAlign="center" wrap="wrap">
                  <span className="size-3 rounded-[4px] bg-(--c) shrink-0" aria-hidden="true" />
                  <Heading level={3} accessibilityLevel={2} weight="semibold" className="mr-auto">
                    {s.name}
                  </Heading>
                  <Badge label={KIND_LABELS[s.kind]} />
                  {s.archived ? <Badge label="Archived" /> : null}
                  {s.is_tax_withheld === 0 ? (
                    <Badge
                      variant="warning"
                      label={`Tax reserve ${((s.tax_reserve_bps ?? 0) / 100).toFixed(0)}% · ${fmt(
                        taxSum.totalContractorTaxReserveCents
                      )}`}
                    />
                  ) : null}
                </HStack>

                <SourceSparkline
                  sourceName={s.name}
                  href={`/sources/${s.id}`}
                  items={spark.items}
                  yrs={spark.yrs}
                  max={spark.max}
                />

                <dl className="grid grid-cols-2 gap-y-3 gap-x-4 pt-3 border-t border-[var(--border-subtle)]">
                  <div>
                    <dt className="text-[12px] text-[var(--text-muted)]">All time</dt>
                    <dd className="num text-[15px] font-semibold text-[var(--text-primary)] mt-0.5">{fmt(totalCents)}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[var(--text-muted)]">Paycheques</dt>
                    <dd className="num text-[15px] font-semibold text-[var(--text-primary)] mt-0.5">{ps.length}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[var(--text-muted)]">
                      Average deposit
                    </dt>
                    <dd className="num text-[15px] font-medium text-[var(--text-primary)] mt-0.5">
                      {ps.length ? fmt(totalCents / ps.length) : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[var(--text-muted)]">Last paid</dt>
                    <dd className="text-[15px] font-medium text-[var(--text-primary)] mt-0.5">
                      {ps.length ? dateLabel(ps[0].paid_on) : '—'}
                    </dd>
                  </div>
                  {timedHours ? (
                    <Fragment>
                      <div>
                        <dt className="text-[12px] text-[var(--text-muted)]">
                          Take-home / hour
                        </dt>
                        <dd className="num text-[15px] font-medium text-[var(--text-primary)] mt-0.5">
                          {fmt(timedCents / timedHours)}/h net
                          {taxSum.effectiveGrossHourlyCents &&
                          taxSum.effectiveGrossHourlyCents >
                            Math.round(timedCents / timedHours) ? (
                            <span className="block text-[12px] text-[var(--text-muted)] num mt-0.5">
                              {fmt(taxSum.effectiveGrossHourlyCents)}/h gross
                            </span>
                          ) : null}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[12px] text-[var(--text-muted)]">
                          Hours added
                        </dt>
                        <dd className="num text-[15px] font-medium text-[var(--text-primary)] mt-0.5">
                          {+timedHours.toFixed(2)}
                        </dd>
                      </div>
                    </Fragment>
                  ) : null}
                </dl>
              </SourceCardShell>
            );
          })}
        </div>
      ) : (
        <Card padding={8}>
          <EmptyState
            title="No income sources yet"
            description="Add an employer, freelance client, or benefit payer to start adding paycheques."
            actions={<AddSourceButton />}
          />
        </Card>
      )}
    </section>
  );
}
