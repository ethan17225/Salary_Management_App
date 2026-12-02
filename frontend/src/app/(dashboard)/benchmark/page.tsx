import { BenchmarkRunsView, getBenchmarkRuns } from '@/features/benchmark';

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function BenchmarkPage({ searchParams }: PageProps) {
  const filters = await searchParams;
  const runs = await getBenchmarkRuns();

  return (
    <BenchmarkRunsView
      runs={runs}
      yearParam={typeof filters.year === 'string' ? filters.year : undefined}
    />
  );
}
