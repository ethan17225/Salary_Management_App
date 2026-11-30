'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useDialogs } from '@/components/ui/dialog-provider';
import type { UserProfile } from '@/types/payday';
import { logoutAction, updateProfileAction } from '../actions/auth-actions';

function userInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function UserMenu({ user }: { user: UserProfile | null }) {
  const router = useRouter();
  const { toast } = useDialogs();
  const dlgRef = useRef<HTMLDialogElement | null>(null);

  const [name, setName] = useState(user?.name ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState<'save' | 'logout' | null>(null);

  if (!user) return null;

  function openAccountDialog() {
    if (!user) return;
    setName(user.name);
    setCurrentPassword('');
    setNewPassword('');
    setError('');
    setPending(null);
    dlgRef.current?.showModal();
  }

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
    dlgRef.current?.close();
    toast('Account updated');
    router.refresh();
  }

  async function handleLogout() {
    if (pending) return;
    setPending('logout');
    await logoutAction();
    dlgRef.current?.close();
    router.push('/login');
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        className="btn px-2.5 sm:px-3.5"
        aria-label={`Account settings for ${user.name}`}
        onClick={openAccountDialog}
      >
        <span
          className="size-6 rounded-full bg-accent-soft text-accent-2 text-[12px] font-semibold grid place-items-center shrink-0"
          aria-hidden="true"
        >
          {userInitials(user.name)}
        </span>
        <span className="hidden sm:inline max-w-[140px] truncate text-[14px] font-medium">
          {user.name}
        </span>
      </button>

      <dialog
        ref={dlgRef}
        aria-labelledby="account-dialog-title"
        onClick={(e) => {
          if (e.target === dlgRef.current && pending === null) dlgRef.current.close();
        }}
      >
        <form onSubmit={handleSave} className="p-6 grid gap-4" noValidate>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="account-dialog-title" className="text-[20px] font-semibold tracking-[-0.02em]">
                Account
              </h2>
              <p className="text-[14px] text-muted mt-0.5 num">{user.email}</p>
            </div>
            <button
              type="button"
              className="btn px-3 min-h-[40px]"
              disabled={pending !== null}
              onClick={() => dlgRef.current?.close()}
            >
              Close
            </button>
          </div>

          <div>
            <label className="block text-[14px] font-medium text-ink mb-1.5" htmlFor="acct-name">
              Display name
            </label>
            <input
              id="acct-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <fieldset className="rounded-2xl border border-line bg-surface/60 p-4 grid gap-3">
            <legend className="text-[13px] font-medium text-muted px-1">
              Change password (optional)
            </legend>
            <div>
              <label
                className="block text-[14px] font-medium text-ink mb-1"
                htmlFor="acct-curr-pass"
              >
                Current password
              </label>
              <input
                id="acct-curr-pass"
                name="current_password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div>
              <label
                className="block text-[14px] font-medium text-ink mb-1"
                htmlFor="acct-new-pass"
              >
                New password
              </label>
              <input
                id="acct-new-pass"
                name="new_password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
          </fieldset>

          {error ? (
            <div
              role="alert"
              className="rounded-lg bg-[#fdf1f0] border border-[#f2c8c4] px-3.5 py-2.5 text-[14px] text-down"
            >
              {error}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line">
            <button
              type="button"
              className="btn danger"
              disabled={pending !== null}
              onClick={handleLogout}
            >
              {pending === 'logout' ? 'Signing out…' : 'Sign out'}
            </button>
            <button type="submit" className="btn primary" disabled={pending !== null}>
              {pending === 'save' ? 'Saving…' : 'Save account'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
