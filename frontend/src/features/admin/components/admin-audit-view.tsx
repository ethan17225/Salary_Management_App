'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Selector } from '@astryxdesign/core/Selector';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { PageHeader } from '@/components/layout/page-header';
import { ExportButton } from '@/components/ui/export-button';
import { formatUtcTimestamp, plural } from '@/lib/utils';
import type { AuditLogEntry } from '../types/admin-types';

export function AdminAuditView({ logs }: { logs: AuditLogEntry[] }) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  const [fTargetType, setFTargetType] = useState('');
  const [fAction, setFAction] = useState('');
  const [fSearch, setFSearch] = useState('');

  const targetTypeOptions = useMemo(() => {
    const types = Array.from(new Set(logs.map((l) => l.target_type))).sort();
    return [
      { value: '', label: 'All targets' },
      ...types.map((t) => ({ value: t, label: t })),
    ];
  }, [logs]);

  const actionOptions = useMemo(() => {
    const actions = Array.from(new Set(logs.map((l) => l.action))).sort();
    return [
      { value: '', label: 'All actions' },
      ...actions.map((a) => ({ value: a, label: a })),
    ];
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = fSearch.trim().toLowerCase();
    return logs.filter((entry) => {
      if (fTargetType && entry.target_type !== fTargetType) return false;
      if (fAction && entry.action !== fAction) return false;
      if (q) {
        const hay = [
          entry.actor_email,
          entry.actor_role,
          entry.action,
          entry.target_type,
          entry.target_id ?? '',
          entry.summary,
          JSON.stringify(entry.details),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [logs, fTargetType, fAction, fSearch]);

  const isFiltered = Boolean(fTargetType || fAction || fSearch.trim());
  const exportParams = new URLSearchParams();
  if (fTargetType) exportParams.set('target_type', fTargetType);
  if (fAction) exportParams.set('action', fAction);
  if (fSearch.trim()) exportParams.set('q', fSearch.trim());
  const exportQs = exportParams.toString();
  const exportHref = exportQs
    ? `/api/admin/audit-logs/export.csv?${exportQs}`
    : '/api/admin/audit-logs/export.csv';

  return (
    <section>
      <PageHeader
        title="Audit log"
        subtitle="Immutable trail of administrative, user management, impersonation, and telemetry actions."
        actions={
          <>
            <ExportButton href={exportHref} label="Export CSV" />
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

      <Card padding={4}>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-3">
            <Selector
              label="Target type"
              options={targetTypeOptions}
              value={fTargetType}
              onChange={(v) => setFTargetType(v ?? '')}
              width="100%"
            />
          </div>
          <div className="sm:col-span-3">
            <Selector
              label="Action"
              options={actionOptions}
              value={fAction}
              onChange={(v) => setFAction(v ?? '')}
              width="100%"
            />
          </div>
          <div className={isFiltered ? 'sm:col-span-5' : 'sm:col-span-6'}>
            <TextInput
              type="search"
              label="Search"
              htmlName="q"
              startIcon="search"
              hasClear
              autoComplete="off"
              enterKeyHint="search"
              hasAutoCorrect={false}
              hasSpellCheck={false}
              value={fSearch}
              onChange={setFSearch}
              placeholder="Actor email, summary, or details…"
              width="100%"
            />
          </div>
          {isFiltered ? (
            <div className="sm:col-span-1 flex sm:justify-end">
              <Button
                variant="ghost"
                label="Clear"
                onClick={() => {
                  setFTargetType('');
                  setFAction('');
                  setFSearch('');
                }}
              />
            </div>
          ) : null}
        </div>
      </Card>

      <div className="mt-4">
        <Card padding={0}>
          <div className="px-4 py-3 border-b border-[var(--color-border)] text-[13px] text-[var(--color-text-secondary)]">
            Showing{' '}
            <span className="num text-[var(--color-text-primary)] font-medium">
              {filteredLogs.length}
            </span>{' '}
            of{' '}
            <span className="num text-[var(--color-text-primary)] font-medium">
              {plural(logs.length, 'event')}
            </span>
          </div>

          {filteredLogs.length === 0 ? (
            <div className="p-8">
              <EmptyState
                title={logs.length === 0 ? 'No audit events recorded yet' : 'No matching audit events'}
                description="Administrative changes, log mutations, and impersonation events appear here."
              />
            </div>
          ) : (
            <>
              <div
                tabIndex={0}
                role="region"
                aria-label="Admin audit log entries"
                className="hidden md:block overflow-x-auto payday-scroll"
              >
                <table className="payday-table">
                  <caption className="sr-only">Admin audit log entries</caption>
                  <thead>
                    <tr>
                      <th scope="col">Time</th>
                      <th scope="col">Actor</th>
                      <th scope="col">Action</th>
                      <th scope="col">Target</th>
                      <th scope="col">Summary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.map((e) => (
                      <tr key={e.id}>
                        <td className="num text-[12px] text-[var(--color-text-secondary)] whitespace-nowrap align-top">
                          {formatUtcTimestamp(e.created_at)}
                        </td>
                        <td className="align-top">
                          <div className="text-sm font-medium">{e.actor_email}</div>
                          <div className="text-[12px] text-[var(--color-text-secondary)]">
                            {e.actor_role}
                          </div>
                        </td>
                        <td className="align-top">
                          <Badge variant="neutral" label={e.action} />
                        </td>
                        <td className="num text-[13px] align-top">
                          {e.target_type}
                          {e.target_id ? ` #${e.target_id}` : ''}
                        </td>
                        <td className="align-top max-w-[360px]">
                          <div className="text-sm">{e.summary}</div>
                          {Object.keys(e.details).length > 0 ? (
                            <details className="mt-1">
                              <summary className="text-[12px] text-[var(--color-text-accent)] cursor-pointer">
                                View details
                              </summary>
                              <pre className="num text-[12px] mt-1 p-2 rounded-[8px] bg-[var(--color-background-muted)] overflow-x-auto">
                                {JSON.stringify(e.details, null, 2)}
                              </pre>
                            </details>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="md:hidden list-none m-0 p-0 divide-y divide-[var(--color-border)]">
                {filteredLogs.map((e) => (
                  <li key={e.id} className="p-4 grid gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="neutral" label={e.action} />
                      <span className="num text-[12px] text-[var(--color-text-secondary)]">
                        {formatUtcTimestamp(e.created_at)}
                      </span>
                    </div>
                    <p className="text-sm font-medium">{e.summary}</p>
                    <Text as="p" type="supporting" color="secondary" size="sm">
                      {e.actor_email} ({e.actor_role}) · {e.target_type}
                      {e.target_id ? ` #${e.target_id}` : ''}
                    </Text>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>
    </section>
  );
}
