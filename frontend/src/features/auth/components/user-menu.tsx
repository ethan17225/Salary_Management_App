'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { useThemeMode, type ThemeMode } from '@/app/providers';
import { useDialogs } from '@/components/ui/dialog-provider';
import type { UserProfile, UserRole } from '@/types/payday';
import {
  logoutAction,
  stopImpersonationAction,
  updateProfileAction,
} from '../actions/auth-actions';

function roleBadgeProps(role: UserRole) {
  if (role === 'ADMIN') return { variant: 'orange' as const, label: 'Admin' };
  if (role === 'DEVELOPER') return { variant: 'teal' as const, label: 'Developer' };
  return { variant: 'neutral' as const, label: 'User' };
}

export function UserMenu({ user }: { user: UserProfile | null }) {
  const router = useRouter();
  const { accountDialogOpen, closeAccountDialog, toast } = useDialogs();
  const { mode, systemMode, setMode } = useThemeMode();

  const [name, setName] = useState(user?.name ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState<'save' | 'logout' | 'stop' | null>(null);
  const currentPasswordRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!accountDialogOpen || !user) return;
    setName(user.name);
    setCurrentPassword('');
    setNewPassword('');
    setShowPasswords(false);
    setError('');
    setPending(null);
  }, [accountDialogOpen, user]);

  if (!user) return null;

  const isImpersonating = Boolean(user.impersonated_by);
  const hasPassword = user.has_password !== false;
  const connectedProviders = (user.auth_providers ?? []).map((p) =>
    p === 'google' ? 'Google' : p
  );
  const badge = roleBadgeProps(user.role);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (pending || isImpersonating) return;

    if (hasPassword && newPassword && !currentPassword) {
      setError('Enter your current password to set a new password.');
      currentPasswordRef.current?.focus();
      return;
    }

    setError('');
    setPending('save');
    const result = await updateProfileAction({
      name,
      current_password: hasPassword ? currentPassword : '',
      new_password: newPassword,
    });
    if (!result.success) {
      setError(result.error);
      setPending(null);
      return;
    }

    setPending(null);
    closeAccountDialog();
    toast('Account updated');
    router.refresh();
  }

  async function handleStopImpersonation() {
    if (pending) return;
    setPending('stop');
    const result = await stopImpersonationAction();
    if (!result.success) {
      setError(result.error);
      setPending(null);
      return;
    }
    closeAccountDialog();
    toast('Returned to your account');
    router.push(result.data?.role === 'ADMIN' ? '/admin' : '/system/users');
    router.refresh();
  }

  async function handleLogout() {
    if (pending) return;
    setPending('logout');
    await logoutAction();
    closeAccountDialog();
    router.push('/login');
    router.refresh();
  }

  return (
    <Dialog
      isOpen={accountDialogOpen}
      onOpenChange={(open) => {
        if (!open && pending === null) closeAccountDialog();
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
            if (!open && pending === null) closeAccountDialog();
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

            <Divider />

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

            {connectedProviders.length > 0 ? (
              <HStack gap={2} hAlign="between" vAlign="center">
                <Text as="span" type="label" color="secondary">
                  Connected sign-in
                </Text>
                <Text as="span" type="label" weight="medium">
                  {connectedProviders.join(', ')}
                </Text>
              </HStack>
            ) : null}

            {!isImpersonating ? (
              <VStack
                gap={3}
                padding={4}
                className="rounded-[var(--radius-container,12px)] border border-[var(--color-border)] bg-[var(--color-background-muted)]"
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

            {error ? <Banner status="error" title={error} /> : null}
          </VStack>
        </div>

        <Divider />

        <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
          <Button
            type="button"
            variant="destructive"
            label={pending === 'logout' ? 'Signing out…' : 'Sign out'}
            isLoading={pending === 'logout'}
            isDisabled={pending !== null && pending !== 'logout'}
            onClick={() => void handleLogout()}
          />
          <HStack gap={2} wrap="wrap">
            <Button
              type="button"
              variant="secondary"
              label="Close"
              isDisabled={pending !== null}
              onClick={closeAccountDialog}
            />
            {!isImpersonating ? (
              <Button
                type="submit"
                variant="primary"
                label={pending === 'save' ? 'Saving…' : 'Save account'}
                isLoading={pending === 'save'}
                isDisabled={pending !== null && pending !== 'save'}
              />
            ) : null}
          </HStack>
        </HStack>
      </form>
    </Dialog>
  );
}
