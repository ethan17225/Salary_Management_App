'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { BrandLogo } from '@/components/BrandLogo';
import { sanitizeNextPath } from '@/lib/auth-redirect';
import type { AuthProviders } from '@/types/payday';
import { demoLoginAction, loginAction, registerAction } from '../actions/auth-actions';

interface AuthCardProps {
  mode: 'login' | 'register';
  demoEnabled?: boolean;
  providers?: AuthProviders;
  initialError?: string;
  nextPath?: string;
}

function GoogleIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function AuthCard({
  mode,
  demoEnabled = false,
  providers = {
    google: false,
    password_reset: false,
    demo_login: false,
    allow_registration: true,
    maintenance_mode: false,
    maintenance_message: '',
  },
  initialError = '',
  nextPath = '/',
}: AuthCardProps) {
  const router = useRouter();
  const isRegister = mode === 'register';
  const showDemoLogin = Boolean(demoEnabled || providers.demo_login);
  const safeNext = sanitizeNextPath(nextPath);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState(initialError);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [pending, setPending] = useState<'submit' | 'demo' | 'google' | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const passwordRef = useRef<HTMLInputElement | null>(null);

  function handleGoogleStart() {
    if (pending || !providers.google) return;
    setError('');
    setPending('google');
    const params = new URLSearchParams();
    if (rememberMe) params.set('remember_me', 'true');
    if (isRegister) params.set('intent', 'signup');
    const query = params.toString();
    window.location.assign(`/api/auth/oauth/google/start${query ? `?${query}` : ''}`);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;

    setError('');
    setFieldErrors({});
    setPending('submit');

    try {
      const result = isRegister
        ? await registerAction({ name, email, password, remember_me: rememberMe })
        : await loginAction({ email, password, remember_me: rememberMe });

      if (!result.success) {
        setError(result.error);
        const nextErrors = result.fieldErrors ?? {};
        setFieldErrors(nextErrors);
        if (nextErrors.name?.length) {
          nameRef.current?.focus();
        } else if (nextErrors.email?.length) {
          emailRef.current?.focus();
        } else if (nextErrors.password?.length) {
          passwordRef.current?.focus();
        }
        return;
      }

      const defaultDest =
        result.data?.role === 'ADMIN' && !result.data?.impersonated_by ? '/admin' : '/';
      const dest = safeNext !== '/' ? safeNext : defaultDest;
      router.push(dest);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed. Try again.');
    } finally {
      setPending(null);
    }
  }

  async function handleDemoLogin() {
    if (pending) return;
    setError('');
    setFieldErrors({});
    setPending('demo');

    try {
      const result = await demoLoginAction();
      if (!result.success) {
        setError(result.error);
        return;
      }

      const defaultDest =
        result.data?.role === 'ADMIN' && !result.data?.impersonated_by ? '/admin' : '/';
      const dest = safeNext !== '/' ? safeNext : defaultDest;
      router.push(dest);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open demo account.');
    } finally {
      setPending(null);
    }
  }

  const nameError = fieldErrors.name?.[0];
  const emailError = fieldErrors.email?.[0];
  const passwordError = fieldErrors.password?.[0];

  return (
    <div className="w-full max-w-[420px]">
      <div className="flex justify-center mb-6">
        <BrandLogo size={42} showWordmark />
      </div>

      <Card padding={6}>
        <VStack gap={5}>
          <div>
            <Heading level={1} weight="semibold">
              {isRegister ? 'Create your account' : 'Sign in to ChequeMate'}
            </Heading>
            <Text as="p" type="supporting" color="secondary" className="mt-1">
              {isRegister
                ? 'Keep your income sources, paystubs, and allocation buckets private to your account.'
                : 'Track take-home pay, tax reserves, and pay-yourself-first allocations.'}
            </Text>
          </div>

          {providers.maintenance_mode ? (
            <Banner
              status="warning"
              collapsible={false}
              title="Maintenance mode active"
              description={
                providers.maintenance_message ||
                'ChequeMate is temporarily unavailable. Only administrators can sign in right now.'
              }
            />
          ) : null}

          {isRegister && !providers.allow_registration ? (
            <Banner
              status="info"
              collapsible={false}
              title="Registration is currently closed"
              description="An administrator has paused new account sign-ups. Sign in with an existing account instead."
            />
          ) : (
            <>
              {providers.google ? (
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    width="100%"
                    icon={<GoogleIcon />}
                    label={
                      pending === 'google'
                        ? 'Redirecting to Google…'
                        : isRegister
                          ? 'Continue with Google'
                          : 'Sign in with Google'
                    }
                    isLoading={pending === 'google'}
                    isDisabled={pending !== null && pending !== 'google'}
                    onClick={handleGoogleStart}
                  />

                  <div className="flex items-center gap-3" aria-hidden="true">
                    <div className="h-px flex-1 bg-[var(--color-border)]" />
                    <Text as="span" type="supporting" color="secondary">
                      or
                    </Text>
                    <div className="h-px flex-1 bg-[var(--color-border)]" />
                  </div>
                </>
              ) : null}

              <form onSubmit={handleSubmit} noValidate>
                <VStack gap={4}>
                  {isRegister ? (
                    <TextInput
                      ref={nameRef}
                      label="Full name"
                      htmlName="name"
                      autoComplete="name"
                      enterKeyHint="next"
                      placeholder="Alex Rivera"
                      value={name}
                      onChange={setName}
                      status={nameError ? { type: 'error', message: nameError } : undefined}
                      isRequired
                      hasAutoFocus
                    />
                  ) : null}

                  <TextInput
                    ref={emailRef}
                    type="email"
                    label="Email address"
                    htmlName="email"
                    autoComplete="username"
                    hasSpellCheck={false}
                    enterKeyHint="next"
                    placeholder="alex@example.com"
                    value={email}
                    onChange={setEmail}
                    status={emailError ? { type: 'error', message: emailError } : undefined}
                    isRequired
                    hasAutoFocus={!isRegister}
                  />

                  <div className="grid gap-1.5">
                    <TextInput
                      ref={passwordRef}
                      type={showPassword ? 'text' : 'password'}
                      label="Password"
                      htmlName="password"
                      autoComplete={isRegister ? 'new-password' : 'current-password'}
                      enterKeyHint="done"
                      description={isRegister && !passwordError ? 'At least 8 characters.' : undefined}
                      value={password}
                      onChange={setPassword}
                      status={passwordError ? { type: 'error', message: passwordError } : undefined}
                      isRequired
                    />
                    <div className="flex items-center justify-end gap-2">
                      {!isRegister && providers.password_reset ? (
                        <Link
                          href="/forgot-password"
                          className="mr-auto text-[13px] font-medium text-[var(--color-text-accent)] hover:underline"
                        >
                          Forgot password?
                        </Link>
                      ) : null}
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

                  <CheckboxInput
                    htmlName="remember_me"
                    label="Remember me for 30 days"
                    value={rememberMe}
                    onChange={setRememberMe}
                    isDisabled={pending !== null}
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
            </>
          )}

          {!isRegister && showDemoLogin ? (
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
                  Explores sample paycheques with demo access
                </Text>
              </VStack>
            </>
          ) : null}

          {isRegister || providers.allow_registration ? (
            <>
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
                    New to ChequeMate?{' '}
                    <Link
                      href="/register"
                      className="font-medium text-[var(--color-text-accent)] hover:underline"
                    >
                      Create an account
                    </Link>
                  </>
                )}
              </div>
            </>
          ) : null}
        </VStack>
      </Card>
    </div>
  );
}
