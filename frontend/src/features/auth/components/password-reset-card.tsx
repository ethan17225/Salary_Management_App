'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { BrandLogo } from '@/components/BrandLogo';
import { useToast } from '@astryxdesign/core/Toast';
import { forgotPasswordAction, resetPasswordAction } from '../actions/auth-actions';

export function PasswordResetCard({
  mode,
  token = '',
}: {
  mode: 'forgot' | 'reset';
  token?: string;
}) {
  const router = useRouter();
  const showToast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    setError('');
    try {
      if (mode === 'forgot') {
        const res = await forgotPasswordAction({ email });
        if (!res.success) return setError(res.error);
        setSent(true);
      } else {
        const res = await resetPasswordAction({
          token,
          new_password: password,
          confirm_password: confirm,
        });
        if (!res.success) return setError(res.error);
        showToast({ body: 'Password changed. Sign in with your new password.' });
        router.push('/login');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="w-full max-w-[420px]">
      <div className="flex justify-center mb-6">
        <BrandLogo size={42} showWordmark />
      </div>
      <Card padding={6}>
        <form onSubmit={submit}>
          <VStack gap={5}>
            <div>
              <Heading level={1} weight="semibold">
                {mode === 'forgot' ? 'Reset your password' : 'Choose a new password'}
              </Heading>
              <Text as="p" type="supporting" color="secondary" className="mt-1">
                {mode === 'forgot'
                  ? "Enter your account email and we'll send you a reset link."
                  : 'This signs you out on every device.'}
              </Text>
            </div>

            {sent ? (
              <Banner
                status="success"
                title="Check your email"
                description="If an account uses that email, we sent a reset link. It expires in 30 minutes."
              />
            ) : mode === 'forgot' ? (
              <TextInput
                type="email"
                label="Email address"
                htmlName="email"
                autoComplete="email"
                value={email}
                onChange={setEmail}
                isRequired
                hasAutoFocus
              />
            ) : (
              <>
                <TextInput
                  type="password"
                  label="New password"
                  htmlName="new_password"
                  autoComplete="new-password"
                  description="At least 8 characters."
                  value={password}
                  onChange={setPassword}
                  isRequired
                  hasAutoFocus
                />
                <TextInput
                  type="password"
                  label="Confirm new password"
                  htmlName="confirm_password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={setConfirm}
                  isRequired
                />
              </>
            )}

            {error ? (
              <Banner status="error" title={error}>
                {mode === 'reset' ? (
                  <Link href="/forgot-password" className="font-medium underline">
                    Request a new link
                  </Link>
                ) : null}
              </Banner>
            ) : null}

            {!sent ? (
              <Button
                type="submit"
                variant="primary"
                width="100%"
                label={
                  pending
                    ? mode === 'forgot'
                      ? 'Sending…'
                      : 'Saving…'
                    : mode === 'forgot'
                      ? 'Send reset link'
                      : 'Change password'
                }
                isLoading={pending}
              />
            ) : null}

            <Text as="p" type="supporting" color="secondary" className="text-center">
              <Link href="/login" className="font-medium text-[var(--color-text-accent)] hover:underline">
                Back to sign in
              </Link>
            </Text>
          </VStack>
        </form>
      </Card>
    </div>
  );
}
