'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Selector } from '@astryxdesign/core/Selector';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { useThemeMode, type ThemeMode } from '@/app/providers';
import { useDialogs } from '@/components/ui/dialog-provider';
import { SessionErrorBanner } from '@/components/ui/session-error-banner';
import { roleBadge, type Currency } from '@/lib/utils';
import type { UserProfile } from '@/types/payday';
import { ExportButton } from '@/components/ui/export-button';
import { OAUTH_ERROR_MESSAGES } from '../oauth-errors';
import {
  deleteAccountAction,
  logoutAction,
  logoutAllDevicesAction,
  saveCurrencyAction,
  stopImpersonationAction,
  unlinkGoogleAction,
  updateProfileAction,
} from '../actions/auth-actions';

const CURRENCY_OPTIONS: Array<{ value: Currency; label: string }> = [
  { value: 'CAD', label: 'Canadian dollar (CAD)' },
  { value: 'USD', label: 'US dollar (USD)' },
  { value: 'EUR', label: 'Euro (EUR)' },
  { value: 'GBP', label: 'British pound (GBP)' },
  { value: 'AUD', label: 'Australian dollar (AUD)' },
];

const LINK_ERRORS: Record<string, string> = {
  ...OAUTH_ERROR_MESSAGES,
  email_mismatch:
    "Your Google email doesn't match this account. Sign in with Google from the login page instead.",
  linked_elsewhere: 'That Google account is already linked to another ChequeMate account.',
  link_impersonating: "You can't connect Google while impersonating.",
  demo_locked: "The demo account can't be changed.",
};

export function UserMenu({
  user,
  currency = null,
  googleEnabled = false,
}: {
  user: UserProfile | null;
  currency?: Currency | null;
  googleEnabled?: boolean;
}) {
  const router = useRouter();
  const { accountDialogOpen, closeAccountDialog, toast, errorToast } = useDialogs();
  const { mode, systemMode, setMode } = useThemeMode();

  const [name, setName] = useState(user?.name ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);
  const [pending, setPending] = useState<'save' | 'logout' | 'logout_all' | 'stop' | null>(null);
  const [confirmLogoutAllOpen, setConfirmLogoutAllOpen] = useState(false);
  const [currencyPending, setCurrencyPending] = useState(false);
  const [unlinkPending, setUnlinkPending] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deletePending, setDeletePending] = useState(false);

  async function handleDeleteAccount() {
    if (deletePending) return;
    setDeletePending(true);
    setError('');
    setSessionExpired(false);
    try {
      const result = await deleteAccountAction(
        user?.has_password !== false ? { password: deleteConfirm } : { confirm: deleteConfirm }
      );
      if (!result.success) {
        setError(result.error);
        setSessionExpired(Boolean(result.sessionExpired));
        return;
      }
      closeAccountDialog();
      toast('Your account was deleted.');
      router.push('/login');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't delete your account.");
    } finally {
      setDeletePending(false);
    }
  }
  const currentPasswordRef = useRef<HTMLInputElement | null>(null);

  async function handleCurrency(next: Currency) {
    if (currencyPending || next === currency) return;
    setCurrencyPending(true);
    setError('');
    setSessionExpired(false);
    try {
      const result = await saveCurrencyAction(next);
      if (!result.success) {
        setError(result.error);
        setSessionExpired(Boolean(result.sessionExpired));
        return;
      }
      toast(`Currency set to ${next}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save your currency.");
    } finally {
      setCurrencyPending(false);
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linked = params.get('oauth_linked');
    const linkError = params.get('oauth_error');
    if (!linked && !linkError) return;
    if (linked) toast('Google connected');
    else errorToast(LINK_ERRORS[linkError!] ?? LINK_ERRORS.failed);
    params.delete('oauth_linked');
    params.delete('oauth_error');
    const qs = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  }, [toast, errorToast]);

  async function handleUnlinkGoogle() {
    if (unlinkPending) return;
    setUnlinkPending(true);
    setError('');
    setSessionExpired(false);
    try {
      const res = await unlinkGoogleAction();
      if (!res.success) {
        setError(res.error);
        setSessionExpired(Boolean(res.sessionExpired));
        return;
      }
      toast('Google disconnected');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't disconnect Google.");
    } finally {
      setUnlinkPending(false);
    }
  }

  useEffect(() => {
    if (!accountDialogOpen || !user) return;
    setName(user.name);
    setCurrentPassword('');
    setNewPassword('');
    setShowPasswords(false);
    setError('');
    setSessionExpired(false);
    setPending(null);
    setConfirmLogoutAllOpen(false);
    setDeleteOpen(false);
    setDeleteConfirm('');
  }, [accountDialogOpen, user]);

  if (!user) return null;

  const isImpersonating = Boolean(user.impersonated_by);
  const isDemoUser = Boolean(user.is_demo);
  const canEditAccount = !isImpersonating && !isDemoUser;
  const hasPassword = user.has_password !== false;
  const connectedProviders = (user.auth_providers ?? []).map((p) =>
    p === 'google' ? 'Google' : p
  );
  const isGoogleLinked = (user.auth_providers ?? []).includes('google');
  const badge = roleBadge(user.role);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (pending || !canEditAccount) return;

    if (hasPassword && newPassword && !currentPassword) {
      setError('Enter your current password to set a new password.');
      setSessionExpired(false);
      currentPasswordRef.current?.focus();
      return;
    }

    setError('');
    setSessionExpired(false);
    setPending('save');
    try {
      const result = await updateProfileAction({
        name,
        current_password: hasPassword ? currentPassword : '',
        new_password: newPassword,
      });
      if (!result.success) {
        setError(result.error);
        setSessionExpired(Boolean(result.sessionExpired));
        return;
      }

      closeAccountDialog();
      toast('Account updated');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update account.');
    } finally {
      setPending(null);
    }
  }

  async function handleStopImpersonation() {
    if (pending) return;
    setError('');
    setSessionExpired(false);
    setPending('stop');
    try {
      const result = await stopImpersonationAction();
      if (!result.success) {
        setError(result.error);
        setSessionExpired(Boolean(result.sessionExpired));
        return;
      }
      closeAccountDialog();
      toast('Returned to your account');
      router.push(result.data?.role === 'ADMIN' ? '/admin' : '/system/users');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not restore your session.');
    } finally {
      setPending(null);
    }
  }

  async function handleLogout() {
    if (pending) return;
    setError('');
    setSessionExpired(false);
    setPending('logout');
    try {
      const result = await logoutAction();
      if (!result.success) {
        setError(result.error);
        setSessionExpired(Boolean(result.sessionExpired));
        return;
      }
      closeAccountDialog();
      router.push('/login');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign out.');
    } finally {
      setPending(null);
    }
  }

  async function handleLogoutAll() {
    if (pending || !canEditAccount) return;
    setError('');
    setSessionExpired(false);
    setPending('logout_all');
    try {
      const result = await logoutAllDevicesAction();
      if (!result.success) {
        setError(result.error);
        setSessionExpired(Boolean(result.sessionExpired));
        return;
      }
      setConfirmLogoutAllOpen(false);
      closeAccountDialog();
      toast('Signed out of all devices');
      router.push('/login');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign out all devices.');
    } finally {
      setPending(null);
    }
  }

  const isAnyBusy = pending !== null || deletePending || unlinkPending || currencyPending;

  return (
    <>
      <Dialog
      isOpen={accountDialogOpen}
      onOpenChange={(open) => {
        if (!open && !isAnyBusy) closeAccountDialog();
      }}
      width={480}
      maxHeight="88dvh"
      purpose="form"
      padding={5}
    >
      <form onSubmit={handleSave} noValidate className="flex flex-col flex-1 min-h-0 gap-4">
        <DialogHeader
          title="Account & settings"
          subtitle={user.email}
          onOpenChange={(open) => {
            if (!open && !isAnyBusy) closeAccountDialog();
          }}
        />

        <div className="flex-1 min-h-0 overflow-y-auto -mx-1 px-1 py-0.5">
          <VStack gap={4}>
            <HStack gap={2} hAlign="between" vAlign="center">
              <Text as="span" type="label" color="secondary">
                Account role
              </Text>
              <Badge variant={badge.variant} label={badge.label} />
            </HStack>

            {user.impersonated_by ? (
              <Banner
                status="warning"
                collapsible={false}
                title={`Impersonating ${user.email}`}
                description={`Signed in as ${user.impersonated_by.email} (${user.impersonated_by.role}). Credential changes are disabled until you return to your own account.`}
                endContent={
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    label={pending === 'stop' ? 'Returning…' : 'Return to my account'}
                    isLoading={pending === 'stop'}
                    onClick={() => void handleStopImpersonation()}
                  />
                }
              />
            ) : null}

            <VStack gap={2}>
              <Text as="span" type="label" weight="medium">
                Appearance
              </Text>
              <SegmentedControl
                label="Theme appearance"
                value={mode}
                onChange={(val) => setMode(val as ThemeMode)}
                layout="fill"
                size="sm"
              >
                <SegmentedControlItem value="light" label="Light" />
                <SegmentedControlItem value="dark" label="Dark" />
                <SegmentedControlItem
                  value="system"
                  label={`System (${systemMode === 'dark' ? 'Dark' : 'Light'})`}
                />
              </SegmentedControl>
            </VStack>

            {currency ? (
              <Selector
                label="Currency"
                description="Changes how amounts are shown. ChequeMate doesn't convert between currencies."
                options={CURRENCY_OPTIONS}
                value={currency}
                isDisabled={currencyPending}
                onChange={(val) => {
                  if (val) void handleCurrency(val as Currency);
                }}
              />
            ) : null}

            <Divider />

            {isDemoUser ? (
              <Banner
                status="info"
                collapsible={false}
                title="Shared demo account"
                description="This shared demo account is read-only. Create your own account to change profile details or passwords."
              />
            ) : (
              <TextInput
                label="Display name"
                htmlName="name"
                autoComplete="name"
                enterKeyHint="next"
                value={name}
                onChange={setName}
                isDisabled={isImpersonating}
                isRequired
              />
            )}

            {connectedProviders.length > 0 || (googleEnabled && canEditAccount) ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 grid gap-0.5">
                  <Text as="span" type="label" color="secondary">
                    Connected sign-in
                  </Text>
                  <Text as="span" type="label" weight="medium">
                    {connectedProviders.length > 0 ? connectedProviders.join(', ') : 'None'}
                  </Text>
                  {isGoogleLinked && !hasPassword ? (
                    <Text as="span" type="supporting" color="secondary">
                      Add a password before disconnecting Google.
                    </Text>
                  ) : null}
                </div>
                {canEditAccount && googleEnabled && !isGoogleLinked ? (
                  <a
                    href="/api/auth/oauth/google/start?intent=link"
                    className="inline-flex items-center h-8 [@media(pointer:coarse)]:h-11 px-3 rounded-[var(--radius-element,10px)] border border-[var(--border)] text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--surface-2)]"
                  >
                    Connect Google
                  </a>
                ) : null}
                {canEditAccount && isGoogleLinked && hasPassword ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    label={unlinkPending ? 'Disconnecting…' : 'Disconnect Google'}
                    isLoading={unlinkPending}
                    onClick={() => void handleUnlinkGoogle()}
                  />
                ) : null}
              </div>
            ) : null}

            {canEditAccount ? (
              <VStack
                gap={3}
                padding={4}
                className="rounded-[var(--radius-container,12px)] border border-[var(--border-subtle)] bg-[var(--surface-2)]"
              >
                <HStack gap={2} hAlign="between" vAlign="center">
                  <Text as="span" type="label" weight="semibold" color="secondary">
                    {hasPassword ? 'Change password' : 'Set a password'}
                  </Text>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    icon={
                      showPasswords ? (
                        <EyeSlashIcon className="size-4" aria-hidden="true" />
                      ) : (
                        <EyeIcon className="size-4" aria-hidden="true" />
                      )
                    }
                    label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                    aria-pressed={showPasswords}
                    onClick={() => setShowPasswords((prev) => !prev)}
                  />
                </HStack>
                {hasPassword ? (
                  <TextInput
                    ref={currentPasswordRef}
                    type={showPasswords ? 'text' : 'password'}
                    label="Current password"
                    htmlName="current_password"
                    autoComplete="current-password"
                    enterKeyHint="next"
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    isOptional
                  />
                ) : null}
                <TextInput
                  type={showPasswords ? 'text' : 'password'}
                  label={hasPassword ? 'New password' : 'Password'}
                  htmlName="new_password"
                  autoComplete="new-password"
                  enterKeyHint="done"
                  description={!hasPassword ? 'Optional. Lets you sign in with email too.' : undefined}
                  value={newPassword}
                  onChange={setNewPassword}
                  isOptional
                />
              </VStack>
            ) : null}

            {currency ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 grid gap-0.5">
                  <Text as="p" type="label" weight="semibold" color="secondary">
                    Your data
                  </Text>
                  <Text as="p" type="supporting" color="secondary">
                    Sources, paycheques, splits, buckets, and goals in one JSON file.
                  </Text>
                </div>
                <ExportButton href="/api/export/account.json" label="Download full backup (JSON)" />
              </div>
            ) : null}

            <div className="flex flex-col gap-3 rounded-[var(--radius-container,12px)] border border-[var(--border-subtle)] bg-[var(--surface-2)] p-4">
              <div className="min-w-0 grid gap-0.5">
                <Text as="p" type="label" weight="semibold">
                  Sessions
                </Text>
                <Text as="p" type="supporting" color="secondary">
                  {canEditAccount
                    ? 'End access on this browser or every remembered device.'
                    : 'End your session on this browser.'}
                </Text>
              </div>
              <HStack gap={2} wrap="wrap">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  label={pending === 'logout' ? 'Signing out…' : 'Sign out'}
                  isLoading={pending === 'logout'}
                  isDisabled={pending !== null && pending !== 'logout'}
                  onClick={() => void handleLogout()}
                />
                {canEditAccount ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    label={pending === 'logout_all' ? 'Signing out…' : 'Sign out all devices'}
                    isLoading={pending === 'logout_all'}
                    isDisabled={pending !== null && pending !== 'logout_all'}
                    onClick={() => setConfirmLogoutAllOpen(true)}
                  />
                ) : null}
              </HStack>
            </div>

            {canEditAccount ? (
              <div className="flex flex-col gap-3 rounded-[var(--radius-container,12px)] border border-[color-mix(in_srgb,var(--destructive)_26%,transparent)] bg-[var(--destructive-soft)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0 grid gap-0.5">
                    <p className="text-[14px] font-semibold text-[var(--destructive)] m-0">
                      Danger zone
                    </p>
                    <Text as="p" type="supporting" color="secondary">
                      Permanently deletes your account and all data.
                    </Text>
                  </div>
                  <button
                    type="button"
                    aria-expanded={deleteOpen}
                    disabled={pending !== null || deletePending}
                    onClick={() => setDeleteOpen((v) => !v)}
                    className="inline-flex items-center justify-center min-h-[34px] [@media(pointer:coarse)]:min-h-[44px] px-3 rounded-[var(--radius-element,10px)] bg-[#B91C1C] hover:bg-[#991B1B] border border-[#991B1B] text-[#FFFFFF] text-[13px] font-medium cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--destructive)] focus-visible:outline-offset-2 shrink-0"
                  >
                    {deleteOpen ? 'Cancel' : 'Delete account…'}
                  </button>
                </div>
                {deleteOpen ? (
                  <div className="pt-3 border-t border-[color-mix(in_srgb,var(--destructive)_22%,transparent)]">
                    <VStack gap={2}>
                      <Text as="p" type="supporting">
                        Download a backup first if you might want your data later.
                      </Text>
                      <TextInput
                        label={hasPassword ? 'Your password, to confirm' : 'Type DELETE to confirm'}
                        type={hasPassword ? 'password' : 'text'}
                        autoComplete={hasPassword ? 'current-password' : 'off'}
                        value={deleteConfirm}
                        onChange={setDeleteConfirm}
                      />
                      <div>
                        <button
                          type="button"
                          disabled={
                            deletePending ||
                            (hasPassword ? !deleteConfirm : deleteConfirm.trim() !== 'DELETE')
                          }
                          onClick={() => void handleDeleteAccount()}
                          className="inline-flex items-center justify-center min-h-[34px] [@media(pointer:coarse)]:min-h-[44px] px-3 rounded-[var(--radius-element,10px)] bg-[#B91C1C] hover:bg-[#991B1B] border border-[#991B1B] text-[#FFFFFF] text-[13px] font-medium cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--destructive)] focus-visible:outline-offset-2"
                        >
                          {deletePending ? 'Deleting…' : 'Delete my account'}
                        </button>
                      </div>
                    </VStack>
                  </div>
                ) : null}
              </div>
            ) : null}

            <SessionErrorBanner error={error} sessionExpired={sessionExpired} />
          </VStack>
        </div>

        <Divider />

        <HStack gap={2} hAlign="end" vAlign="center" wrap="wrap">
          <Button
            type="button"
            variant="secondary"
            label="Close"
            isDisabled={isAnyBusy}
            onClick={closeAccountDialog}
          />
          {canEditAccount ? (
            <Button
              type="submit"
              variant="primary"
              label={pending === 'save' ? 'Saving…' : 'Save account'}
              isLoading={pending === 'save'}
              isDisabled={pending !== null && pending !== 'save'}
            />
          ) : null}
        </HStack>
      </form>
    </Dialog>

    <AlertDialog
      isOpen={confirmLogoutAllOpen}
      onOpenChange={(open) => {
        if (!open && pending === null) setConfirmLogoutAllOpen(false);
      }}
      title="Sign out all devices?"
      description="This revokes every active session and remembered login across all browsers, including this one."
      cancelLabel="Cancel"
      actionLabel="Sign out all devices"
      actionVariant="destructive"
      isActionLoading={pending === 'logout_all'}
      onAction={() => void handleLogoutAll()}
    />
    </>
  );
}
