import { notFound } from 'next/navigation';
import { BenchmarkRunDetailView, getBenchmarkRunById } from '@/features/benchmark';
import { requireDeveloperPage } from '@/features/system';

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function SystemBatchLogDetailPage({ params, searchParams }: PageProps) {
  await requireDeveloperPage();
  const { id } = await params;
  const filters = await searchParams;

  if (!/^\d+$/.test(id)) notFound();
  const numId = Number(id);
  if (!Number.isSafeInteger(numId) || numId <= 0) notFound();

  const run = await getBenchmarkRunById(numId);
  if (!run) notFound();

  return (
    <BenchmarkRunDetailView
      run={run}
      yearParam={typeof filters.year === 'string' ? filters.year : undefined}
    />
  );
}
