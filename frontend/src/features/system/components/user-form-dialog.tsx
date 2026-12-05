'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Selector } from '@astryxdesign/core/Selector';
import { Switch } from '@astryxdesign/core/Switch';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { useDialogs } from '@/components/ui/dialog-provider';
import type { UserProfile, UserRole } from '@/types/payday';
import {
  createSystemUserAction,
  revokeUserSessionsAction,
  updateSystemUserAction,
} from '../actions/system-actions';
import type { SystemUserSummary } from '../types/system-types';

export function UserFormDialog({
  isOpen,
  editingUser,
  currentUser,
  onOpenChange,
  onSaved,
}: {
  isOpen: boolean;
  editingUser: SystemUserSummary | null;
  currentUser: UserProfile;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const { toast } = useDialogs();
  const isEdit = editingUser !== null;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('USER');
  const [isActive, setIsActive] = useState(true);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState<'save' | 'revoke' | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setPending(null);
    setPassword('');
    setShowPassword(false);
    if (editingUser) {
      setName(editingUser.name);
      setEmail(editingUser.email);
      setRole(editingUser.role);
      setIsActive(editingUser.is_active);
    } else {
      setName('');
      setEmail('');
      setRole('USER');
      setIsActive(true);
    }
  }, [isOpen, editingUser]);

  const roleOptions =
    currentUser.role === 'ADMIN'
      ? [
          { value: 'USER', label: 'User' },
          { value: 'DEVELOPER', label: 'Developer' },
          { value: 'ADMIN', label: 'Admin' },
        ]
      : [
          { value: 'USER', label: 'User' },
          { value: 'DEVELOPER', label: 'Developer' },
        ];

  const isSelf = Boolean(editingUser && editingUser.id === currentUser.id);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    setError('');
    setPending('save');

    const res = isEdit
      ? await updateSystemUserAction(editingUser.id, {
          name,
          email,
          role,
          is_active: isActive,
          new_password: password,
        })
      : await createSystemUserAction({
          name,
          email,
          role,
          is_active: isActive,
          password,
        });

    setPending(null);
    if (!res.success) {
      setError(res.error);
      return;
    }

    toast(isEdit ? 'User updated' : 'User created');
    onOpenChange(false);
    onSaved();
  }

  async function handleRevokeSessions() {
    if (!editingUser || pending) return;
    setError('');
    setPending('revoke');
    const res = await revokeUserSessionsAction(editingUser.id);
    setPending(null);
    if (!res.success) {
      setError(res.error);
      return;
    }
    toast(`Revoked active sessions for ${editingUser.email}`);
    onSaved();
  }

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!pending) onOpenChange(open);
      }}
      width={500}
      maxHeight="88dvh"
      purpose="form"
      padding={5}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1 min-h-0 gap-4">
        <DialogHeader
          title={isEdit ? `Edit ${editingUser.name}` : 'Add user'}
          subtitle={isEdit ? editingUser.email : 'Create a new ChequeMate account.'}
          onOpenChange={(open) => {
            if (!pending) onOpenChange(open);
          }}
        />

        <div className="flex-1 min-h-0 overflow-y-auto -mx-1 px-1 py-0.5">
          <VStack gap={3}>
            <TextInput
              label="Full name"
              htmlName="name"
              autoComplete="off"
              enterKeyHint="next"
              value={name}
              onChange={setName}
              placeholder="Alex Rivera"
              hasAutoFocus
              isRequired
            />

            <TextInput
              type="email"
              label="Email address"
              htmlName="email"
              autoComplete="off"
              hasSpellCheck={false}
              enterKeyHint="next"
              value={email}
              onChange={setEmail}
              placeholder="user@example.com"
              isRequired
            />

            <Selector
              label="Role"
              options={roleOptions}
              value={role}
              onChange={(v) => setRole((v as UserRole) || 'USER')}
              isDisabled={isSelf && currentUser.role === 'ADMIN'}
              width="100%"
            />

            <Switch
              label="Account active"
              description={
                isSelf
                  ? 'You cannot suspend your own active account.'
                  : 'Suspended users cannot sign in and existing tokens are rejected.'
              }
              value={isActive}
              isDisabled={isSelf}
              onChange={setIsActive}
            />

            <div className="grid gap-1.5">
              <TextInput
                type={showPassword ? 'text' : 'password'}
                label={isEdit ? 'Reset password' : 'Password'}
                htmlName="password"
                autoComplete="new-password"
                enterKeyHint="done"
                description={
                  isEdit
                    ? 'Optional. Setting a new password signs out existing sessions.'
                    : 'At least 8 characters.'
                }
                value={password}
                onChange={setPassword}
                isOptional={isEdit}
                isRequired={!isEdit}
              />
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  icon={
                    showPassword ? (
                      <EyeSlashIcon className="size-4" aria-hidden="true" />
                    ) : (
                      <EyeIcon className="size-4" aria-hidden="true" />
                    )
                  }
                  label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((prev) => !prev)}
                />
              </div>
            </div>

            {isEdit ? (
              <div className="p-3.5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-background-muted)] flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <Text as="div" type="label" weight="medium">
                    Session token version #{editingUser.token_version}
                  </Text>
                  <Text as="div" type="supporting" color="secondary" size="sm">
                    Force sign-out across all browsers and API clients.
                  </Text>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  label={pending === 'revoke' ? 'Revoking…' : 'Revoke sessions'}
                  isLoading={pending === 'revoke'}
                  isDisabled={pending !== null && pending !== 'revoke'}
                  onClick={() => void handleRevokeSessions()}
                />
              </div>
            ) : null}

            {error ? <Banner status="error" title={error} /> : null}
          </VStack>
        </div>

        <Divider />

        <HStack gap={2} hAlign="end">
          <Button
            type="button"
            variant="secondary"
            label="Cancel"
            isDisabled={pending !== null}
            onClick={() => onOpenChange(false)}
          />
          <Button
            type="submit"
            variant="primary"
            label={pending === 'save' ? 'Saving…' : isEdit ? 'Save user' : 'Create user'}
            isLoading={pending === 'save'}
            isDisabled={pending !== null && pending !== 'save'}
          />
        </HStack>
      </form>
    </Dialog>
  );
}
