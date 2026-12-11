'use client';

import { useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { PageHeader } from '@/components/layout/page-header';
import { fmt, formatDuration, formatUtcTimestamp, plural } from '@/lib/utils';
import type { AdminOverview } from '../types/admin-types';

export function AdminOverviewView({ overview }: { overview: AdminOverview }) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  const { users, finance, pipeline, system, config, recent_audit_logs, recent_errors } = overview;

  const importSuccessRate =
    pipeline.import_logs_total > 0
      ? `${Math.round((pipeline.import_logs_ok / pipeline.import_logs_total) * 100)}%`
      : '—';

  const batchAccuracy =
    pipeline.batch_field_total > 0
      ? `${Math.round((pipeline.batch_field_correct / pipeline.batch_field_total) * 100)}%`
      : '—';

  const parserEntries = Object.entries(pipeline.by_parser).sort((a, b) => b[1] - a[1]);

  return (
    <section>
      <PageHeader
        title="Admin control center"
        subtitle="Platform-wide statistics, system health, pipeline telemetry, and recent governance events."
        actions={
          <>
            <Button variant="secondary" label="App controls" href="/admin/controls" />
            <Button variant="secondary" label="Manage users" href="/system/users" />
            <Button
              type="button"
              variant="secondary"
              label={isRefreshing ? 'Refreshing…' : 'Refresh'}
              isLoading={isRefreshing}
              onClick={() => startTransition(() => router.refresh())}
            />
          </>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Badge variant="neutral" label={`Env: ${system.environment}`} />
        <Badge variant="neutral" label={`DB: ${system.database_dialect}`} />
        <Badge
          variant={config.maintenance_mode ? 'error' : 'success'}
          label={config.maintenance_mode ? 'Maintenance ON' : 'Service Online'}
        />
        <Badge
          variant={config.allow_registration ? 'success' : 'warning'}
          label={config.allow_registration ? 'Sign-ups Open' : 'Sign-ups Paused'}
        />
        <Badge
          variant={system.effective_vision_enabled ? 'teal' : 'neutral'}
          label={`OCR: ${system.ocr_runtime} (${system.vision_model})`}
        />
        <Badge
          variant={system.google_oauth_enabled ? 'success' : 'neutral'}
          label={system.google_oauth_enabled ? 'Google OAuth Ready' : 'Google OAuth Off'}
        />
      </div>

      <Card padding={0}>
        <dl className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-border)]">
          <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
            <dt className="text-[13px] text-[var(--color-text-secondary)]">Accounts</dt>
            <dd className="num text-[22px] font-semibold mt-1">{users.total}</dd>
            <dd className="num text-[12px] text-[var(--color-text-secondary)] mt-1">
              {users.active} active · {users.suspended} suspended
            </dd>
          </div>
          <div className="p-4">
            <dt className="text-[13px] text-[var(--color-text-secondary)]">Platform net volume</dt>
            <dd className="num text-[22px] font-semibold mt-1">{fmt(finance.total_net_cents)}</dd>
            <dd className="num text-[12px] text-[var(--color-text-secondary)] mt-1">
              {plural(finance.paycheques_total, 'paycheque')} ·{' '}
              {plural(finance.sources_total, 'source')}
            </dd>
          </div>
          <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
            <dt className="text-[13px] text-[var(--color-text-secondary)]">Import success rate</dt>
            <dd className="num text-[22px] font-semibold text-[var(--up)] mt-1">
              {importSuccessRate}
            </dd>
            <dd className="num text-[12px] text-[var(--color-text-secondary)] mt-1">
              {pipeline.import_logs_ok}/{pipeline.import_logs_total} ok · avg{' '}
              {formatDuration(pipeline.avg_duration_ms)}
            </dd>
          </div>
          <div className="p-4">
            <dt className="text-[13px] text-[var(--color-text-secondary)]">Batch field accuracy</dt>
            <dd className="num text-[22px] font-semibold mt-1">{batchAccuracy}</dd>
            <dd className="num text-[12px] text-[var(--color-text-secondary)] mt-1">
              {pipeline.batch_field_correct}/{pipeline.batch_field_total} fields ·{' '}
              {plural(pipeline.batch_runs_total, 'batch')}
            </dd>
          </div>
        </dl>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <Card padding={5}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <Heading level={2} weight="semibold">
              Accounts & roles
            </Heading>
            <Button variant="ghost" size="sm" label="Open Users" href="/system/users" />
          </div>
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div className="p-3 rounded-[10px] bg-[var(--color-background-muted)]">
              <dt className="text-[12px] text-[var(--color-text-secondary)]">Admin</dt>
              <dd className="num text-[18px] font-semibold mt-0.5">{users.by_role.ADMIN ?? 0}</dd>
            </div>
            <div className="p-3 rounded-[10px] bg-[var(--color-background-muted)]">
              <dt className="text-[12px] text-[var(--color-text-secondary)]">Developer</dt>
              <dd className="num text-[18px] font-semibold mt-0.5">
                {users.by_role.DEVELOPER ?? 0}
              </dd>
            </div>
            <div className="p-3 rounded-[10px] bg-[var(--color-background-muted)]">
              <dt className="text-[12px] text-[var(--color-text-secondary)]">User</dt>
              <dd className="num text-[18px] font-semibold mt-0.5">{users.by_role.USER ?? 0}</dd>
            </div>
            <div className="p-3 rounded-[10px] bg-[var(--color-background-muted)]">
              <dt className="text-[12px] text-[var(--color-text-secondary)]">New (7 days)</dt>
              <dd className="num text-[18px] font-semibold mt-0.5">{users.recent_signups_7d}</dd>
            </div>
            <div className="p-3 rounded-[10px] bg-[var(--color-background-muted)]">
              <dt className="text-[12px] text-[var(--color-text-secondary)]">Google linked</dt>
              <dd className="num text-[18px] font-semibold mt-0.5">{users.google_linked_count}</dd>
            </div>
            <div className="p-3 rounded-[10px] bg-[var(--color-background-muted)]">
              <dt className="text-[12px] text-[var(--color-text-secondary)]">Allocation rules</dt>
              <dd className="num text-[18px] font-semibold mt-0.5">
                {finance.allocation_rules_total}
              </dd>
            </div>
          </dl>
        </Card>

        <Card padding={5}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <Heading level={2} weight="semibold">
              Import pipeline breakdown
            </Heading>
            <Button variant="ghost" size="sm" label="Import Logs" href="/system/import-logs" />
          </div>
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div className="p-3 rounded-[10px] bg-[var(--color-background-muted)]">
              <dt className="text-[12px] text-[var(--color-text-secondary)]">Runs (24h)</dt>
              <dd className="num text-[18px] font-semibold mt-0.5">{pipeline.import_logs_24h}</dd>
            </div>
            <div className="p-3 rounded-[10px] bg-[var(--color-background-muted)]">
              <dt className="text-[12px] text-[var(--color-text-secondary)]">Errors</dt>
              <dd className="num text-[18px] font-semibold text-[var(--down)] mt-0.5">
                {pipeline.import_logs_error}
              </dd>
            </div>
            <div className="p-3 rounded-[10px] bg-[var(--color-background-muted)]">
              <dt className="text-[12px] text-[var(--color-text-secondary)]">Gross tracked</dt>
              <dd className="num text-[16px] font-semibold mt-1">
                {fmt(finance.total_gross_cents)}
              </dd>
            </div>
          </dl>
          <div className="mt-3 pt-3 border-t border-[var(--color-border)] flex flex-wrap gap-2">
            {parserEntries.length === 0 ? (
              <Text as="span" type="supporting" color="secondary" size="sm">
                No parser executions recorded yet.
              </Text>
            ) : (
              parserEntries.map(([parser, count]) => (
                <Badge key={parser} variant="neutral" label={`${parser}: ${count}`} />
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <Card padding={0}>
          <div className="px-5 py-4 border-b border-[var(--color-border)] flex items-center justify-between gap-2">
            <Heading level={3} weight="semibold">
              Recent import errors
            </Heading>
            <Button
              variant="ghost"
              size="sm"
              label="View all"
              href="/system/import-logs?status=error"
            />
          </div>
          {recent_errors.length === 0 ? (
            <div className="p-5">
              <EmptyState
                isCompact
                title="No recent import errors"
                description="All recent file parses and imports completed cleanly."
              />
            </div>
          ) : (
            <ul className="list-none m-0 p-0 divide-y divide-[var(--color-border)]">
              {recent_errors.map((err) => (
                <li key={err.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/system/import-logs/${err.id}`}
                      className="font-medium text-[var(--color-text-primary)] hover:text-[var(--color-text-accent)] hover:underline block truncate"
                    >
                      #{err.id} · {err.filename ?? err.stage}
                    </Link>
                    <Text as="p" type="supporting" color="secondary" size="sm" className="truncate">
                      {err.error_message || 'Pipeline error'} · {err.user_email ?? `User #${err.user_id}`}
                    </Text>
                  </div>
                  <span className="num text-[12px] text-[var(--color-text-secondary)] shrink-0">
                    {formatUtcTimestamp(err.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card padding={0}>
          <div className="px-5 py-4 border-b border-[var(--color-border)] flex items-center justify-between gap-2">
            <Heading level={3} weight="semibold">
              Recent audit trail
            </Heading>
            <Button variant="ghost" size="sm" label="Full audit log" href="/admin/audit" />
          </div>
          {recent_audit_logs.length === 0 ? (
            <div className="p-5">
              <EmptyState
                isCompact
                title="No audit events yet"
                description="Administrative, user, and telemetry actions are recorded here."
              />
            </div>
          ) : (
            <ul className="list-none m-0 p-0 divide-y divide-[var(--color-border)]">
              {recent_audit_logs.map((a) => (
                <li key={a.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <HStack gap={1.5} vAlign="center" wrap="wrap">
                      <Badge variant="neutral" label={a.action} />
                      <span className="text-sm font-medium truncate">{a.summary}</span>
                    </HStack>
                    <Text as="p" type="supporting" color="secondary" size="sm" className="mt-1">
                      {a.actor_email} ({a.actor_role})
                    </Text>
                  </div>
                  <span className="num text-[12px] text-[var(--color-text-secondary)] shrink-0">
                    {formatUtcTimestamp(a.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </section>
  );
}
