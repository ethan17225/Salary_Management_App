'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { demoLoginAction, loginAction, registerAction } from '../actions/auth-actions';

interface AuthCardProps {
  mode: 'login' | 'register';
  demoEnabled?: boolean;
}

export function AuthCard({ mode, demoEnabled = false }: AuthCardProps) {
  const router = useRouter();
  const isRegister = mode === 'register';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [pending, setPending] = useState<'submit' | 'demo' | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;

    setError('');
    setFieldErrors({});
    setPending('submit');

    const result = isRegister
      ? await registerAction({ name, email, password })
      : await loginAction({ email, password });

    if (!result.success) {
      setError(result.error);
      setFieldErrors(result.fieldErrors ?? {});
      setPending(null);
      return;
    }

    router.push('/');
    router.refresh();
  }

  async function handleDemoLogin() {
    if (pending) return;
    setError('');
    setFieldErrors({});
    setPending('demo');

    const result = await demoLoginAction();
    if (!result.success) {
      setError(result.error);
      setPending(null);
      return;
    }

    router.push('/');
    router.refresh();
  }

  const nameError = fieldErrors.name?.[0];
  const emailError = fieldErrors.email?.[0];
  const passwordError = fieldErrors.password?.[0];

  return (
    <div className="w-full max-w-[420px]">
      <HStack gap={3} hAlign="center" vAlign="center" className="mb-6">
        <span
          className="size-9 rounded-[10px] bg-[var(--color-accent)] text-[var(--color-on-accent)] grid place-items-center text-[17px] font-bold"
          aria-hidden="true"
        >
          P
        </span>
        <span className="font-semibold text-[22px] tracking-[-0.02em]">Payday</span>
      </HStack>

      <Card padding={6}>
        <VStack gap={5}>
          <div>
            <Heading level={1} weight="semibold">
              {isRegister ? 'Create your account' : 'Sign in to Payday'}
            </Heading>
            <Text as="p" type="supporting" color="secondary" className="mt-1">
              {isRegister
                ? 'Keep your income sources, paystubs, and allocation buckets private to your account.'
                : 'Track take-home pay, tax reserves, and pay-yourself-first allocations.'}
            </Text>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <VStack gap={4}>
              {isRegister ? (
                <TextInput
                  label="Full name"
                  htmlName="name"
                  autoComplete="name"
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={setName}
                  status={nameError ? { type: 'error', message: nameError } : undefined}
                  isRequired
                  hasAutoFocus
                />
              ) : null}

              <TextInput
                type="email"
                label="Email address"
                htmlName="email"
                autoComplete="email"
                placeholder="alex@example.com"
                value={email}
                onChange={setEmail}
                status={emailError ? { type: 'error', message: emailError } : undefined}
                isRequired
                hasAutoFocus={!isRegister}
              />

              <TextInput
                type="password"
                label="Password"
                htmlName="password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                description={isRegister && !passwordError ? 'At least 8 characters.' : undefined}
                value={password}
                onChange={setPassword}
                status={passwordError ? { type: 'error', message: passwordError } : undefined}
                isRequired
              />

              {error ? <Banner status="error" title={error} /> : null}

              <Button
                type="submit"
                variant="primary"
                width="100%"
                label={
                  pending === 'submit'
                    ? isRegister
                      ? 'Creating account…'
                      : 'Signing in…'
                    : isRegister
                      ? 'Create account'
                      : 'Sign in'
                }
                isLoading={pending === 'submit'}
                isDisabled={pending !== null && pending !== 'submit'}
              />
            </VStack>
          </form>

          {!isRegister && demoEnabled ? (
            <>
              <Divider />
              <VStack gap={2} hAlign="center">
                <Button
                  type="button"
                  variant="secondary"
                  width="100%"
                  label={pending === 'demo' ? 'Opening demo…' : 'Try demo account'}
                  isLoading={pending === 'demo'}
                  isDisabled={pending !== null && pending !== 'demo'}
                  onClick={() => void handleDemoLogin()}
                />
                <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                  Explores sample paycheques with demo@payday.local
                </Text>
              </VStack>
            </>
          ) : null}

          <Divider />

          <div className="text-center text-[14px] text-[var(--color-text-secondary)]">
            {isRegister ? (
              <>
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="font-medium text-[var(--color-text-accent)] hover:underline"
                >
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New to Payday?{' '}
                <Link
                  href="/register"
                  className="font-medium text-[var(--color-text-accent)] hover:underline"
                >
                  Create an account
                </Link>
              </>
            )}
          </div>
        </VStack>
      </Card>
    </div>
  );
}
