'use client';

import '@/styles/globals.css';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="m-0 bg-[var(--surface-0)] text-[var(--text-primary)] font-sans text-base leading-normal antialiased">
        <main className="mx-auto max-w-[720px] px-4 sm:px-6 lg:px-8 py-16">
          <div className="rounded-[var(--radius-container,12px)] border border-[var(--border)] bg-[var(--surface-1)] p-10 text-center">
            <h1 className="text-lg font-semibold text-[var(--text-primary)]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              An unexpected error occurred while loading ChequeMate. Try again in a moment.
            </p>
            <p className="mt-5">
              <button
                type="button"
                className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-[var(--radius-element,10px)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--on-accent)] text-sm font-medium cursor-pointer"
                onClick={() => reset()}
              >
                Try again
              </button>
            </p>
          </div>
        </main>
      </body>
    </html>
  );
}
