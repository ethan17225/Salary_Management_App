'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
    <div className="w-full max-w-[440px]">
      <div className="flex items-center gap-2.5 mb-6 justify-center">
        <span
          className="size-8 rounded-lg bg-accent text-white grid place-items-center text-[16px] font-semibold"
          aria-hidden="true"
        >
          P
        </span>
        <span className="font-semibold text-[22px] tracking-[-0.02em] text-ink">Payday</span>
      </div>

      <section className="card">
        <header className="mb-5">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">
            {isRegister ? 'Create your account' : 'Sign in to Payday'}
          </h1>
          <p className="text-muted text-[15px] mt-1">
            {isRegister
              ? 'Keep your income sources, paystubs, and allocation buckets private to your account.'
              : 'Track take-home pay, tax reserves, and pay-yourself-first allocations.'}
          </p>
        </header>

        <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
          {isRegister ? (
            <div>
              <label className="block text-[14px] font-medium text-ink mb-1.5" htmlFor="auth-name">
                Full name
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? 'auth-name-err' : undefined}
                placeholder="Alex Rivera"
                required
              />
              {nameError ? (
                <p id="auth-name-err" className="text-down text-[13px] mt-1">
                  {nameError}
                </p>
              ) : null}
            </div>
          ) : null}

          <div>
            <label className="block text-[14px] font-medium text-ink mb-1.5" htmlFor="auth-email">
              Email address
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'auth-email-err' : undefined}
              placeholder="alex@example.com"
              required
            />
            {emailError ? (
              <p id="auth-email-err" className="text-down text-[13px] mt-1">
                {emailError}
              </p>
            ) : null}
          </div>

          <div>
            <label
              className="block text-[14px] font-medium text-ink mb-1.5"
              htmlFor="auth-password"
            >
              Password
            </label>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={
                passwordError
                  ? 'auth-password-err'
                  : isRegister
                    ? 'auth-password-hint'
                    : undefined
              }
              required
            />
            {passwordError ? (
              <p id="auth-password-err" className="text-down text-[13px] mt-1">
                {passwordError}
              </p>
            ) : isRegister ? (
              <p id="auth-password-hint" className="text-muted text-[13px] mt-1">
                At least 8 characters.
              </p>
            ) : null}
          </div>

          {error ? (
            <div
              role="alert"
              className="rounded-lg bg-[#fdf1f0] border border-[#f2c8c4] px-3.5 py-2.5 text-[14px] text-down"
            >
              {error}
            </div>
          ) : null}

          <button className="btn primary w-full mt-1" type="submit" disabled={pending !== null}>
            {pending === 'submit'
              ? isRegister
                ? 'Creating account…'
                : 'Signing in…'
              : isRegister
                ? 'Create account'
                : 'Sign in'}
          </button>
        </form>

        {!isRegister && demoEnabled ? (
          <div className="mt-4 pt-4 border-t border-line grid gap-2.5">
            <button
              className="btn w-full"
              type="button"
              disabled={pending !== null}
              onClick={handleDemoLogin}
            >
              {pending === 'demo' ? 'Opening demo…' : 'Try demo account'}
            </button>
            <p className="text-[13px] text-muted text-center">
              Explores sample paycheques with <span className="num">demo@payday.local</span>
            </p>
          </div>
        ) : null}

        <footer className="mt-5 pt-4 border-t border-line text-center text-[14px] text-muted">
          {isRegister ? (
            <>
              Already have an account?{' '}
              <Link href="/login" className="link text-accent-2">
                Sign in
              </Link>
            </>
          ) : (
            <>
              New to Payday?{' '}
              <Link href="/register" className="link text-accent-2">
                Create an account
              </Link>
            </>
          )}
        </footer>
      </section>
    </div>
  );
}
