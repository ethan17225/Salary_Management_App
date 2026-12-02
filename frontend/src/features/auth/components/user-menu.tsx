'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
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
import type { UserProfile } from '@/types/payday';
import { logoutAction, updateProfileAction } from '../actions/auth-actions';

export function UserMenu({ user }: { user: UserProfile | null }) {
  const router = useRouter();
  const { accountDialogOpen, closeAccountDialog, toast } = useDialogs();
  const { mode, setMode } = useThemeMode();

  const [name, setName] = useState(user?.name ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState<'save' | 'logout' | null>(null);

  useEffect(() => {
    if (!accountDialogOpen || !user) return;
    setName(user.name);
    setCurrentPassword('');
    setNewPassword('');
    setError('');
    setPending(null);
  }, [accountDialogOpen, user]);

  if (!user) return null;

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (pending) return;

    setError('');
    setPending('save');
    const result = await updateProfileAction({
      name,
      current_password: currentPassword,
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
                <SegmentedControlItem value="system" label="System" />
              </SegmentedControl>
            </VStack>

            <Divider />

            <TextInput
              label="Display name"
              htmlName="name"
              autoComplete="name"
              value={name}
              onChange={setName}
              isRequired
            />

            <VStack
              gap={3}
              padding={4}
              className="rounded-[var(--radius-container,12px)] border border-[var(--color-border)] bg-[var(--color-background-muted)]"
            >
              <Text as="span" type="label" weight="semibold" color="secondary">
                Change password
              </Text>
              <TextInput
                type="password"
                label="Current password"
                htmlName="current_password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={setCurrentPassword}
                isOptional
              />
              <TextInput
                type="password"
                label="New password"
                htmlName="new_password"
                autoComplete="new-password"
                value={newPassword}
                onChange={setNewPassword}
                isOptional
              />
            </VStack>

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
              label="Cancel"
              isDisabled={pending !== null}
              onClick={closeAccountDialog}
            />
            <Button
              type="submit"
              variant="primary"
              label={pending === 'save' ? 'Saving…' : 'Save account'}
              isLoading={pending === 'save'}
              isDisabled={pending !== null && pending !== 'save'}
            />
          </HStack>
        </HStack>
      </form>
    </Dialog>
  );
}
