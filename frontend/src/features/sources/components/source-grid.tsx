import { Fragment } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { PageHeader } from '@/components/layout/page-header';
import { computeAggregateTaxSummary } from '@/lib/tax-intelligence';
import { cn, dateLabel, fmt, KIND_LABELS, MONTHS } from '@/lib/utils';
import { SourceCardShell } from './source-card';
import { AddSourceButton } from './source-detail-actions';
import type { SourceCardSummary } from '../types/source-types';

export function SourceGrid({ summaries }: { summaries: SourceCardSummary[] }) {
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
                  <Heading level={3} weight="semibold" className="mr-auto">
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

                <div>
                  <div className="flex justify-between text-[12px] text-[var(--color-text-secondary)] mb-2">
                    <span>Last 12 months</span>
                    <span className="num">{spark.yrs.map((g) => g.y).join(' – ')}</span>
                  </div>
                  <div
                    className="relative z-10 grid grid-cols-12 gap-x-1"
                    role="img"
                    aria-label={`Last 12 months income for ${s.name}`}
                  >
                    {spark.items.map((it) => (
                      <div
                        key={it.k}
                        className="spark-col group/col relative grid gap-[5px] justify-items-center"
                        data-tip={fmt(it.v)}
                        aria-label={`${MONTHS[it.m - 1]} ${it.y}: ${fmt(it.v)}`}
                      >
                        <div className="w-full h-12 flex items-end rounded-[3px] transition-colors duration-150 group-hover/col:bg-[var(--color-background-muted)]">
                          <span
                            className={cn(
                              'w-full rounded-[3px] block',
                              it.v ? 'bg-(--c)' : 'bg-[var(--color-border-emphasized)]'
                            )}
                            style={{
                              height: it.v ? `${Math.max(8, (it.v / spark.max) * 100)}%` : '3px',
                            }}
                          />
                        </div>
                        <span className="num text-[11px] leading-none text-[var(--color-text-secondary)] group-hover/col:text-[var(--color-text-primary)] group-hover/col:font-medium">
                          {it.m}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div
                    className="num grid grid-cols-12 gap-x-1 mt-[5px] text-[11px] leading-[1.2] text-[var(--color-text-secondary)]"
                    aria-hidden="true"
                  >
                    {spark.yrs.map((g) => (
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

                <dl className="grid grid-cols-2 gap-y-3 gap-x-4 pt-1">
                  <div>
                    <dt className="text-[12px] text-[var(--color-text-secondary)]">All time</dt>
                    <dd className="num text-[15px] font-semibold mt-0.5">{fmt(totalCents)}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[var(--color-text-secondary)]">Paycheques</dt>
                    <dd className="num text-[15px] font-semibold mt-0.5">{ps.length}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[var(--color-text-secondary)]">
                      Average deposit
                    </dt>
                    <dd className="num text-[15px] font-medium mt-0.5">
                      {ps.length ? fmt(totalCents / ps.length) : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[var(--color-text-secondary)]">Last paid</dt>
                    <dd className="text-[15px] font-medium mt-0.5">
                      {ps.length ? dateLabel(ps[0].paid_on) : '—'}
                    </dd>
                  </div>
                  {timedHours ? (
                    <Fragment>
                      <div>
                        <dt className="text-[12px] text-[var(--color-text-secondary)]">
                          Take-home / hour
                        </dt>
                        <dd className="num text-[15px] font-medium mt-0.5">
                          {fmt(timedCents / timedHours)}/h net
                          {taxSum.effectiveGrossHourlyCents &&
                          taxSum.effectiveGrossHourlyCents >
                            Math.round(timedCents / timedHours) ? (
                            <span className="block text-[12px] text-[var(--color-text-secondary)] num mt-0.5">
                              {fmt(taxSum.effectiveGrossHourlyCents)}/h gross
                            </span>
                          ) : null}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[12px] text-[var(--color-text-secondary)]">
                          Hours logged
                        </dt>
                        <dd className="num text-[15px] font-medium mt-0.5">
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
            description="Add an employer, freelance client, or benefit payer to start logging paycheques."
            actions={<AddSourceButton />}
          />
        </Card>
      )}
    </section>
  );
}
