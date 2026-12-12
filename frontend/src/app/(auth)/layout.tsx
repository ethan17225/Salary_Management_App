import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main
      id="main"
      className="min-h-dvh flex items-center justify-center px-4 py-10 bg-[var(--surface-0)]"
      style={{
        backgroundImage:
          'radial-gradient(60% 45% at 50% 0%, color-mix(in srgb, var(--accent) 6%, transparent), transparent 70%)',
      }}
      tabIndex={-1}
    >
      {children}
    </main>
  );
}
