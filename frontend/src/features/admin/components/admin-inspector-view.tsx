'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Selector } from '@astryxdesign/core/Selector';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { PageHeader } from '@/components/layout/page-header';
import { useDialogs } from '@/components/ui/dialog-provider';
import { impersonateUserAction } from '@/features/system/actions/system-actions';
import { UserFormDialog } from '@/features/system/components/user-form-dialog';
import type { SystemUserSummary } from '@/features/system/types/system-types';
import type { UserProfile } from '@/types/payday';
import { fmt, formatDuration, formatUtcTimestamp, plural } from '@/lib/utils';
import {
  adminClearUserLogsAction,
  adminDeleteAllocationAction,
  adminDeletePaychequeAction,
  adminDeleteSourceAction,
} from '../actions/admin-actions';
import type { AdminUserWorkspace } from '../types/admin-types';

type InspectorTab = 'sources' | 'paycheques' | 'allocations' | 'telemetry';

type PendingDelete =
  | { kind: 'paycheque'; id: number; label: string }
  | { kind: 'source'; id: number; label: string }
  | { kind: 'allocation'; id: number; label: string }
  | { kind: 'clear_logs'; label: string }
  | null;

export function AdminInspectorView({
  currentUser,
  users,
  workspace,
}: {
  currentUser: UserProfile;
  users: SystemUserSummary[];
  workspace: AdminUserWorkspace | null;
}) {
  const router = useRouter();
  const { toast } = useDialogs();
  const [, startTransition] = useTransition();

  const [tab, setTab] = useState<InspectorTab>('sources');
  const [pendingAction, setPendingAction] = useState<PendingDelete>(null);
  const [working, setWorking] = useState(false);
  const [impersonating, setImpersonating] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const userOptions = users.map((u) => ({
    value: String(u.id),
    label: `${u.name} (${u.email} · ${u.role})`,
  }));

  const target = workspace?.user ?? null;

  async function handleImpersonate() {
    if (!target || impersonating) return;
    setImpersonating(true);
    const res = await impersonateUserAction(target.id);
    setImpersonating(false);
    if (!res.success) {
      toast(res.error);
      return;
    }
    toast(`Viewing as ${target.email}`);
    router.push('/');
    router.refresh();
  }

  async function confirmSupportAction() {
    if (!target || !pendingAction || working) return;
    setWorking(true);
    let res: { success: boolean; error?: string };
    if (pendingAction.kind === 'paycheque') {
      res = await adminDeletePaychequeAction(target.id, pendingAction.id);
    } else if (pendingAction.kind === 'source') {
      res = await adminDeleteSourceAction(target.id, pendingAction.id);
    } else if (pendingAction.kind === 'allocation') {
      res = await adminDeleteAllocationAction(target.id, pendingAction.id);
    } else {
      res = await adminClearUserLogsAction(target.id);
    }
    setWorking(false);
    if (!res.success) {
      toast(res.error || 'Action failed.');
      return;
    }
    setPendingAction(null);
    toast(pendingAction.kind === 'clear_logs' ? 'User telemetry logs cleared' : 'Record deleted');
    startTransition(() => router.refresh());
  }

  return (
    <section>
      <PageHeader
        title="Data inspector"
        subtitle="Inspect any account's income sources, paycheques, allocations, settings, and telemetry."
        actions={<Button variant="secondary" label="Manage users" href="/system/users" />}
      />

      <Card padding={4}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-6">
            <Selector
              label="Inspect account"
              options={userOptions}
              value={target ? String(target.id) : ''}
              onChange={(val) => {
                if (val) router.push(`/admin/inspector?userId=${encodeURIComponent(val)}`);
              }}
              width="100%"
            />
          </div>
          {target ? (
            <div className="md:col-span-6 flex flex-wrap md:justify-end gap-2">
              {!currentUser.impersonated_by ? (
                <Button
                  type="button"
                  variant="secondary"
                  label="Edit / Reset password"
                  onClick={() => setEditOpen(true)}
                />
              ) : null}
              {target.role !== 'ADMIN' && target.is_active ? (
                <Button
                  type="button"
                  variant="secondary"
                  label={impersonating ? 'Switching…' : 'Impersonate'}
                  isLoading={impersonating}
                  onClick={() => void handleImpersonate()}
                />
              ) : null}
              <Button
                type="button"
                variant="destructive"
                label="Clear user logs"
                onClick={() =>
                  setPendingAction({
                    kind: 'clear_logs',
                    label: `${target.import_logs_count} import log(s) and ${target.batch_logs_count} batch log(s)`,
                  })
                }
              />
            </div>
          ) : null}
        </div>
      </Card>

      {!workspace || !target ? (
        <div className="mt-4">
          <Card padding={6}>
            <EmptyState
              title="Select an account to inspect"
              description="Choose a user above to inspect their sources, paycheques, and logs."
            />
          </Card>
        </div>
      ) : (
        <>
          <div className="mt-4">
            <Card padding={0}>
              <dl className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-border)]">
                <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
                  <dt className="text-[13px] text-[var(--color-text-secondary)]">Account</dt>
                  <dd className="text-[16px] font-semibold mt-1 truncate">{target.name}</dd>
                  <dd className="text-[12px] text-[var(--color-text-secondary)] truncate mt-0.5">
                    {target.email} · {target.role}
                  </dd>
                </div>
                <div className="p-4">
                  <dt className="text-[13px] text-[var(--color-text-secondary)]">Net volume</dt>
                  <dd className="num text-[22px] font-semibold mt-1">
                    {fmt(target.total_net_cents)}
                  </dd>
                </div>
                <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
                  <dt className="text-[13px] text-[var(--color-text-secondary)]">
                    Sources & cheques
                  </dt>
                  <dd className="num text-[18px] font-semibold mt-1">
                    {workspace.sources.length} sources · {workspace.paycheques_total} cheques
                  </dd>
                </div>
                <div className="p-4">
                  <dt className="text-[13px] text-[var(--color-text-secondary)]">Telemetry</dt>
                  <dd className="num text-[18px] font-semibold mt-1">
                    {target.import_logs_count} logs · {target.batch_logs_count} batches
                  </dd>
                </div>
              </dl>
            </Card>
          </div>

          <div className="mt-4">
            <TabList
              value={tab}
              onChange={(v) => setTab(v as InspectorTab)}
              hasDivider
            >
              <Tab value="sources" label={`Sources (${workspace.sources.length})`} />
              <Tab value="paycheques" label={`Paycheques (${workspace.paycheques_total})`} />
              <Tab
                value="allocations"
                label={`Allocations & settings (${workspace.allocations.length})`}
              />
              <Tab
                value="telemetry"
                label={`Telemetry (${workspace.recent_import_logs.length + workspace.recent_batch_logs.length})`}
              />
            </TabList>
          </div>

          {tab === 'sources' ? (
            <Card padding={0} className="mt-4">
              {workspace.sources.length === 0 ? (
                <div className="p-6">
                  <EmptyState isCompact title="No income sources" />
                </div>
              ) : (
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Account income sources"
                  className="overflow-x-auto payday-scroll"
                >
                  <table className="payday-table">
                    <caption className="sr-only">Account income sources</caption>
                    <thead>
                      <tr>
                        <th scope="col">ID</th>
                        <th scope="col">Name</th>
                        <th scope="col">Kind</th>
                        <th scope="col">Schedule</th>
                        <th scope="col">Status</th>
                        <th scope="col" className="text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {workspace.sources.map((s) => (
                        <tr key={s.id}>
                          <td className="num">#{s.id}</td>
                          <td className="font-medium">
                            <span className="inline-flex items-center gap-2">
                              <span
                                className="size-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: s.color }}
                              />
                              {s.name}
                            </span>
                          </td>
                          <td>{s.kind}</td>
                          <td>{s.pay_schedule ?? 'auto'}</td>
                          <td>
                            <Badge
                              variant={s.archived ? 'neutral' : 'success'}
                              label={s.archived ? 'Archived' : 'Active'}
                            />
                          </td>
                          <td className="text-right">
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              label="Delete"
                              aria-label={`Delete source ${s.name}`}
                              onClick={() =>
                                setPendingAction({
                                  kind: 'source',
                                  id: s.id,
                                  label: s.name,
                                })
                              }
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          ) : null}

          {tab === 'paycheques' ? (
            <Card padding={0} className="mt-4">
              {workspace.paycheques_total > workspace.paycheques.length ? (
                <div className="px-4 py-2.5 border-b border-[var(--color-border)] text-[13px] text-[var(--color-text-secondary)]">
                  Showing newest {workspace.paycheques.length} of{' '}
                  {plural(workspace.paycheques_total, 'paycheque')}.
                </div>
              ) : null}
              {workspace.paycheques.length === 0 ? (
                <div className="p-6">
                  <EmptyState isCompact title="No paycheques recorded" />
                </div>
              ) : (
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Account paycheques"
                  className="overflow-x-auto payday-scroll"
                >
                  <table className="payday-table">
                    <caption className="sr-only">Account paycheques</caption>
                    <thead>
                      <tr>
                        <th scope="col">ID</th>
                        <th scope="col">Date</th>
                        <th scope="col">Source ID</th>
                        <th scope="col">Note</th>
                        <th scope="col" className="text-right">Net</th>
                        <th scope="col" className="text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {workspace.paycheques.map((p) => (
                        <tr key={p.id}>
                          <td className="num">#{p.id}</td>
                          <td className="num">{p.paid_on}</td>
                          <td className="num">#{p.source_id}</td>
                          <td className="text-[var(--color-text-secondary)]">{p.note || '—'}</td>
                          <td className="num text-right font-medium">{fmt(p.amount_cents)}</td>
                          <td className="text-right">
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              label="Delete"
                              aria-label={`Delete paycheque #${p.id}`}
                              onClick={() =>
                                setPendingAction({
                                  kind: 'paycheque',
                                  id: p.id,
                                  label: `${p.paid_on} (${fmt(p.amount_cents)})`,
                                })
                              }
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          ) : null}

          {tab === 'allocations' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
              <Card padding={0}>
                <div className="px-4 py-3 border-b border-[var(--color-border)] font-semibold">
                  Allocation rules ({workspace.allocations.length})
                </div>
                {workspace.allocations.length === 0 ? (
                  <div className="p-6">
                    <EmptyState isCompact title="No allocation rules" />
                  </div>
                ) : (
                  <div
                    tabIndex={0}
                    role="region"
                    aria-label="Account allocation rules"
                    className="overflow-x-auto payday-scroll"
                  >
                    <table className="payday-table">
                      <caption className="sr-only">Account allocation rules</caption>
                      <thead>
                        <tr>
                          <th scope="col">Name</th>
                          <th scope="col">Category</th>
                          <th scope="col" className="text-right">Weight</th>
                          <th scope="col" className="text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {workspace.allocations.map((r) => (
                          <tr key={r.id}>
                            <td className="font-medium">{r.name}</td>
                            <td>{r.category}</td>
                            <td className="num text-right">{r.fixed_cents != null ? `$${(r.fixed_cents / 100).toFixed(2)} fixed` : `${((r.weight_bps ?? 0) / 100).toFixed(2)}%`}</td>
                            <td className="text-right">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                label="Delete"
                                aria-label={`Delete allocation ${r.name}`}
                                onClick={() =>
                                  setPendingAction({
                                    kind: 'allocation',
                                    id: r.id,
                                    label: r.name,
                                  })
                                }
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>

              <Card padding={0}>
                <div className="px-4 py-3 border-b border-[var(--color-border)] font-semibold">
                  User settings ({Object.keys(workspace.settings).length})
                </div>
                {Object.keys(workspace.settings).length === 0 ? (
                  <div className="p-6">
                    <EmptyState isCompact title="No custom settings" />
                  </div>
                ) : (
                  <div
                    tabIndex={0}
                    role="region"
                    aria-label="Account user settings"
                    className="overflow-x-auto payday-scroll"
                  >
                    <table className="payday-table">
                      <caption className="sr-only">Account user settings</caption>
                      <thead>
                        <tr>
                          <th scope="col">Key</th>
                          <th scope="col" className="text-right">Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(workspace.settings).map(([k, v]) => (
                          <tr key={k}>
                            <td className="num font-medium">{k}</td>
                            <td className="num text-right">{v}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          ) : null}

          {tab === 'telemetry' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
              <Card padding={0}>
                <div className="px-4 py-3 border-b border-[var(--color-border)] flex items-center justify-between">
                  <span className="font-semibold">Recent import logs</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    label="Open all"
                    href={`/system/import-logs?userId=${target.id}`}
                  />
                </div>
                {workspace.recent_import_logs.length === 0 ? (
                  <div className="p-6">
                    <EmptyState isCompact title="No import logs" />
                  </div>
                ) : (
                  <ul className="list-none m-0 p-0 divide-y divide-[var(--color-border)]">
                    {workspace.recent_import_logs.map((l) => (
                      <li key={l.id} className="px-4 py-3 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/system/import-logs/${l.id}`}
                            className="font-medium text-[var(--color-text-accent)] hover:underline block truncate"
                          >
                            #{l.id} · {l.filename ?? l.stage}
                          </Link>
                          <span className="num text-[12px] text-[var(--color-text-secondary)]">
                            {formatUtcTimestamp(l.created_at)} · {formatDuration(l.duration_ms)}
                          </span>
                        </div>
                        <Badge
                          variant={l.status === 'error' ? 'error' : 'success'}
                          label={l.status.toUpperCase()}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card padding={0}>
                <div className="px-4 py-3 border-b border-[var(--color-border)] flex items-center justify-between">
                  <span className="font-semibold">Recent batch logs</span>
                  <Button variant="ghost" size="sm" label="Open all" href="/system/batch-logs" />
                </div>
                {workspace.recent_batch_logs.length === 0 ? (
                  <div className="p-6">
                    <EmptyState isCompact title="No batch logs" />
                  </div>
                ) : (
                  <ul className="list-none m-0 p-0 divide-y divide-[var(--color-border)]">
                    {workspace.recent_batch_logs.map((b) => (
                      <li key={b.id} className="px-4 py-3 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/system/batch-logs/${b.id}`}
                            className="font-medium text-[var(--color-text-accent)] hover:underline block truncate"
                          >
                            #{b.id} · {b.label ?? plural(b.sample_count, 'file')}
                          </Link>
                          <span className="num text-[12px] text-[var(--color-text-secondary)]">
                            {b.field_correct}/{b.field_total} fields ·{' '}
                            {formatDuration(b.duration_ms)}
                          </span>
                        </div>
                        <Badge
                          variant={b.status === 'error' ? 'error' : 'success'}
                          label={b.status}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          ) : null}
        </>
      )}

      <AlertDialog
        isOpen={pendingAction !== null}
        onOpenChange={(open) => {
          if (!open && !working) setPendingAction(null);
        }}
        title={
          pendingAction?.kind === 'clear_logs'
            ? 'Clear user telemetry logs?'
            : `Delete ${pendingAction?.kind ?? 'record'}?`
        }
        description={`${pendingAction?.label ? `${pendingAction.label} — ` : ''}This support action is permanent and recorded in the admin audit log.`}
        cancelLabel="Cancel"
        actionLabel={working ? 'Applying…' : 'Confirm'}
        actionVariant="destructive"
        isActionLoading={working}
        onAction={() => void confirmSupportAction()}
      />
      <UserFormDialog
        isOpen={editOpen && target !== null}
        editingUser={target}
        currentUser={currentUser}
        onOpenChange={setEditOpen}
        onSaved={() => startTransition(() => router.refresh())}
      />
    </section>
  );
}
