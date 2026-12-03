'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="m-0 bg-[#FAF8F5] text-[#1E252B] font-sans text-base leading-normal antialiased">
        <main className="mx-auto max-w-[720px] px-4 sm:px-6 lg:px-8 py-16">
          <div className="rounded-[12px] border border-[#E2E6E9] bg-white p-10 text-center">
            <h1 className="text-lg font-semibold">Could not reach the ChequeMate server</h1>
            <p className="mt-2 text-sm text-[#3E4A54]">
              {error.message || 'An unexpected error occurred.'}
            </p>
            <p className="mt-5">
              <button
                type="button"
                className="inline-flex items-center justify-center h-9 px-4 rounded-[10px] bg-[#D1492C] hover:bg-[#AE3920] text-white text-sm font-medium cursor-pointer"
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
