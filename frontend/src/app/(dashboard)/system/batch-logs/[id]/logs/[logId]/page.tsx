import { notFound } from 'next/navigation';
import { getBenchmarkRunById } from '@/features/benchmark';
import { getImportLogById, ImportLogDetailView } from '@/features/paycheques';
import { requireDeveloperPage } from '@/features/system';

type PageProps = {
  params: Promise<{ id: string; logId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

function toId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

export default async function SystemBatchFileLogPage({ params, searchParams }: PageProps) {
  await requireDeveloperPage();
  const { id, logId } = await params;
  const filters = await searchParams;
  const runId = toId(id);
  const numLogId = toId(logId);
  if (runId === null || numLogId === null) notFound();

  const [run, log] = await Promise.all([
    getBenchmarkRunById(runId),
    getImportLogById(numLogId),
  ]);
  if (!run || !log || !run.results.some((r) => r.log_id === numLogId)) notFound();

  return (
    <ImportLogDetailView
      log={log}
      yearParam={typeof filters.year === 'string' ? filters.year : undefined}
      backHref={`/system/batch-logs/${runId}`}
      backLabel={`Batch #${runId}`}
    />
  );
}
