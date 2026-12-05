'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { PlusIcon } from '@heroicons/react/24/outline';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { HStack } from '@astryxdesign/core/HStack';
import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { PageHeader } from '@/components/layout/page-header';
import { useDialogs } from '@/components/ui/dialog-provider';
import { fmt, formatUtcTimestamp, plural } from '@/lib/utils';
import type { UserProfile, UserRole } from '@/types/payday';
import { deleteSystemUserAction, impersonateUserAction } from '../actions/system-actions';
import type { SystemUserSummary } from '../types/system-types';
import { UserFormDialog } from './user-form-dialog';

function roleBadge(role: UserRole) {
  if (role === 'ADMIN') return { variant: 'orange' as const, label: 'Admin' };
  if (role === 'DEVELOPER') return { variant: 'teal' as const, label: 'Developer' };
  return { variant: 'neutral' as const, label: 'User' };
}

export function SystemUsersView({
  currentUser,
  users,
}: {
  currentUser: UserProfile;
  users: SystemUserSummary[];
}) {
  const router = useRouter();
  const { toast } = useDialogs();
  const [isRefreshing, startTransition] = useTransition();

  const [fRole, setFRole] = useState('');
  const [fStatus, setFStatus] = useState('');
  const [fSearch, setFSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUserSummary | null>(null);
  const [deletingUser, setDeletingUser] = useState<SystemUserSummary | null>(null);
  const [deletingPending, setDeletingPending] = useState(false);
  const [impersonatingId, setImpersonatingId] = useState<number | null>(null);

  const isAdmin = currentUser.role === 'ADMIN' && !currentUser.impersonated_by;
  const isImpersonating = Boolean(currentUser.impersonated_by);

  const metrics = useMemo(() => {
    let active = 0;
    let suspended = 0;
    let admins = 0;
    let devs = 0;
    let regular = 0;
    for (const u of users) {
      if (u.is_active) active++;
      else suspended++;
      if (u.role === 'ADMIN') admins++;
      else if (u.role === 'DEVELOPER') devs++;
      else regular++;
    }
    return { total: users.length, active, suspended, admins, devs, regular };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = fSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (fRole && u.role !== fRole) return false;
      if (fStatus === 'active' && !u.is_active) return false;
      if (fStatus === 'suspended' && u.is_active) return false;
      if (q) {
        const hay = `${u.id} ${u.name} ${u.email} ${u.role}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, fRole, fStatus, fSearch]);

  const isFiltered = Boolean(fRole || fStatus || fSearch.trim());

  function canEdit(target: SystemUserSummary): boolean {
    if (isImpersonating) return false;
    if (currentUser.role === 'DEVELOPER' && target.role === 'ADMIN') return false;
    return true;
  }

  function canDelete(target: SystemUserSummary): boolean {
    if (!canEdit(target)) return false;
    return target.id !== currentUser.id;
  }

  function canImpersonateTarget(target: SystemUserSummary): boolean {
    if (isImpersonating || target.id === currentUser.id || !target.is_active) return false;
    if (currentUser.role === 'ADMIN') return target.role !== 'ADMIN';
    if (currentUser.role === 'DEVELOPER') return target.role === 'USER';
    return false;
  }

  async function handleImpersonate(target: SystemUserSummary) {
    if (impersonatingId !== null) return;
    setImpersonatingId(target.id);
    const res = await impersonateUserAction(target.id);
    setImpersonatingId(null);
    if (!res.success) {
      toast(res.error);
      return;
    }
    toast(`Viewing as ${target.email}`);
    router.push('/');
    router.refresh();
  }

  async function confirmDelete() {
    if (!deletingUser || deletingPending) return;
    setDeletingPending(true);
    const res = await deleteSystemUserAction(deletingUser.id);
    setDeletingPending(false);
    if (!res.success) {
      toast(res.error);
      return;
    }
    setDeletingUser(null);
    toast('User deleted');
    startTransition(() => router.refresh());
  }

  return (
    <section>
      <PageHeader
        title="Users"
        subtitle="Manage accounts, roles, access status, and impersonation across ChequeMate."
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              label={isRefreshing ? 'Refreshing…' : 'Refresh'}
              isLoading={isRefreshing}
              onClick={() => startTransition(() => router.refresh())}
            />
            {!isImpersonating ? (
              <Button
                type="button"
                variant="primary"
                icon={<PlusIcon className="size-4" aria-hidden="true" />}
                label="Add user"
                onClick={() => {
                  setEditingUser(null);
                  setFormOpen(true);
                }}
              />
            ) : null}
          </>
        }
      />

      <div className="mb-4">
        <Card padding={0}>
          <dl className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-border)]">
            <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
              <dt className="text-[13px] text-[var(--color-text-secondary)]">Total users</dt>
              <dd className="num text-[22px] font-semibold mt-1">{metrics.total}</dd>
            </div>
            <div className="p-4">
              <dt className="text-[13px] text-[var(--color-text-secondary)]">Active</dt>
              <dd className="num text-[22px] font-semibold text-[var(--up)] mt-1">
                {metrics.active}
              </dd>
            </div>
            <div className="p-4 border-r border-[var(--color-border)] lg:border-r-0">
              <dt className="text-[13px] text-[var(--color-text-secondary)]">Suspended</dt>
              <dd className="num text-[22px] font-semibold text-[var(--down)] mt-1">
                {metrics.suspended}
              </dd>
            </div>
            <div className="p-4">
              <dt className="text-[13px] text-[var(--color-text-secondary)]">Role split</dt>
              <dd className="num text-[14px] font-medium mt-2">
                {metrics.admins} Admin · {metrics.devs} Dev · {metrics.regular} User
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card padding={4}>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-3">
            <Selector
              label="Role"
              options={[
                { value: '', label: 'All roles' },
                { value: 'USER', label: 'User' },
                { value: 'DEVELOPER', label: 'Developer' },
                { value: 'ADMIN', label: 'Admin' },
              ]}
              value={fRole}
              onChange={(v) => setFRole(v ?? '')}
              width="100%"
            />
          </div>
          <div className="sm:col-span-3">
            <Selector
              label="Status"
              options={[
                { value: '', label: 'All statuses' },
                { value: 'active', label: 'Active' },
                { value: 'suspended', label: 'Suspended' },
              ]}
              value={fStatus}
              onChange={(v) => setFStatus(v ?? '')}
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
              placeholder="Name, email, or #ID…"
              width="100%"
            />
          </div>
          {isFiltered ? (
            <div className="sm:col-span-1 flex sm:justify-end">
              <Button
                variant="ghost"
                label="Clear"
                onClick={() => {
                  setFRole('');
                  setFStatus('');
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
              {filteredUsers.length}
            </span>{' '}
            of{' '}
            <span className="num text-[var(--color-text-primary)] font-medium">
              {plural(users.length, 'account')}
            </span>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="p-8">
              <EmptyState
                title="No matching accounts"
                description="Try clearing your role, status, or search filter."
                actions={
                  isFiltered ? (
                    <Button
                      variant="secondary"
                      label="Clear filters"
                      onClick={() => {
                        setFRole('');
                        setFStatus('');
                        setFSearch('');
                      }}
                    />
                  ) : undefined
                }
              />
            </div>
          ) : (
            <>
              <div
                tabIndex={0}
                role="region"
                aria-label="ChequeMate user accounts"
                className="hidden md:block overflow-x-auto payday-scroll"
              >
                <table className="payday-table">
                  <caption className="sr-only">ChequeMate user accounts</caption>
                  <thead>
                    <tr>
                      <th scope="col">Account</th>
                      <th scope="col">Role</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="text-right">Data</th>
                      <th scope="col" className="text-right">Net volume</th>
                      <th scope="col">Last sign-in</th>
                      <th scope="col" className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => {
                      const rb = roleBadge(u.role);
                      return (
                        <tr
                          key={u.id}
                          className="hover:bg-[var(--color-background-muted)]/60 transition-colors duration-150"
                        >
                          <td className="align-top max-w-[260px]">
                            <div className="font-medium flex items-center gap-2">
                              <span>{u.name}</span>
                              {u.id === currentUser.id ? (
                                <Badge variant="info" label="You" />
                              ) : null}
                            </div>
                            <div className="text-[13px] text-[var(--color-text-secondary)] truncate">
                              {u.email}
                            </div>
                            <div className="num text-[12px] text-[var(--color-text-secondary)] mt-0.5">
                              #{u.id} ·{' '}
                              {u.auth_providers.length ? u.auth_providers.join(', ') : 'password'}
                            </div>
                          </td>
                          <td className="align-top">
                            <Badge variant={rb.variant} label={rb.label} />
                          </td>
                          <td className="align-top">
                            <Badge
                              variant={u.is_active ? 'success' : 'error'}
                              label={u.is_active ? 'Active' : 'Suspended'}
                            />
                          </td>
                          <td className="num align-top text-right text-[13px]">
                            <div>
                              {plural(u.sources_count, 'source')} ·{' '}
                              {plural(u.paycheques_count, 'cheque')}
                            </div>
                            <div className="text-[12px] text-[var(--color-text-secondary)] mt-0.5">
                              {u.import_logs_count} logs · {u.batch_logs_count} batches
                            </div>
                          </td>
                          <td className="num align-top text-right font-medium">
                            {fmt(u.total_net_cents)}
                          </td>
                          <td className="num align-top text-[12px] text-[var(--color-text-secondary)]">
                            {u.last_login_at ? formatUtcTimestamp(u.last_login_at) : '—'}
                          </td>
                          <td className="align-top text-right whitespace-nowrap">
                            <HStack gap={1.5} hAlign="end">
                              {canImpersonateTarget(u) ? (
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="sm"
                                  label={impersonatingId === u.id ? 'Switching…' : 'Impersonate'}
                                  aria-label={
                                    impersonatingId === u.id
                                      ? `Switching to ${u.name}`
                                      : `Impersonate ${u.name}`
                                  }
                                  isLoading={impersonatingId === u.id}
                                  onClick={() => void handleImpersonate(u)}
                                />
                              ) : null}
                              {isAdmin ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  label="Inspect"
                                  aria-label={`Inspect ${u.name}`}
                                  href={`/admin/inspector?userId=${u.id}`}
                                />
                              ) : null}
                              {canEdit(u) ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  label="Edit"
                                  aria-label={`Edit ${u.name}`}
                                  onClick={() => {
                                    setEditingUser(u);
                                    setFormOpen(true);
                                  }}
                                />
                              ) : null}
                              {canDelete(u) ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  label="Delete"
                                  aria-label={`Delete ${u.name}`}
                                  onClick={() => setDeletingUser(u)}
                                />
                              ) : null}
                            </HStack>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <ul className="md:hidden list-none m-0 p-0 divide-y divide-[var(--color-border)]">
                {filteredUsers.map((u) => {
                  const rb = roleBadge(u.role);
                  return (
                    <li key={u.id} className="p-4 grid gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium truncate">{u.name}</p>
                          <p className="text-[13px] text-[var(--color-text-secondary)] truncate">
                            {u.email}
                          </p>
                        </div>
                        <HStack gap={1}>
                          <Badge variant={rb.variant} label={rb.label} />
                          <Badge
                            variant={u.is_active ? 'success' : 'error'}
                            label={u.is_active ? 'Active' : 'Suspended'}
                          />
                        </HStack>
                      </div>
                      <div className="num text-[13px] text-[var(--color-text-secondary)] flex flex-wrap gap-x-3 gap-y-1">
                        <span>{fmt(u.total_net_cents)}</span>
                        <span>{plural(u.paycheques_count, 'cheque')}</span>
                        <span>{u.import_logs_count} logs</span>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {canImpersonateTarget(u) ? (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            label={impersonatingId === u.id ? 'Switching…' : 'Impersonate'}
                            aria-label={
                              impersonatingId === u.id
                                ? `Switching to ${u.name}`
                                : `Impersonate ${u.name}`
                            }
                            isLoading={impersonatingId === u.id}
                            onClick={() => void handleImpersonate(u)}
                          />
                        ) : null}
                        {isAdmin ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            label="Inspect"
                            aria-label={`Inspect ${u.name}`}
                            href={`/admin/inspector?userId=${u.id}`}
                          />
                        ) : null}
                        {canEdit(u) ? (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            label="Edit"
                            aria-label={`Edit ${u.name}`}
                            onClick={() => {
                              setEditingUser(u);
                              setFormOpen(true);
                            }}
                          />
                        ) : null}
                        {canDelete(u) ? (
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            label="Delete"
                            aria-label={`Delete ${u.name}`}
                            onClick={() => setDeletingUser(u)}
                          />
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </Card>
      </div>

      <UserFormDialog
        isOpen={formOpen}
        editingUser={editingUser}
        currentUser={currentUser}
        onOpenChange={setFormOpen}
        onSaved={() => startTransition(() => router.refresh())}
      />

      <AlertDialog
        isOpen={deletingUser !== null}
        onOpenChange={(open) => {
          if (!open && !deletingPending) setDeletingUser(null);
        }}
        title={`Delete ${deletingUser?.name ?? 'user'}?`}
        description={
          deletingUser
            ? `${deletingUser.email} — permanently deletes the account and all owned data: ${plural(
                deletingUser.sources_count,
                'source'
              )}, ${plural(deletingUser.paycheques_count, 'paycheque')}, ${plural(
                deletingUser.import_logs_count,
                'import log'
              )}.`
            : ''
        }
        cancelLabel="Cancel"
        actionLabel={deletingPending ? 'Deleting…' : 'Delete user'}
        actionVariant="destructive"
        isActionLoading={deletingPending}
        onAction={() => void confirmDelete()}
      />
    </section>
  );
}
