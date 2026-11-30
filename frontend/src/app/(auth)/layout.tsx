import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main
      id="main"
      className="min-h-dvh flex items-center justify-center px-4 py-10 bg-bg"
      tabIndex={-1}
    >
      {children}
    </main>
  );
}
