import { BenchmarkRunsView, getBenchmarkRuns } from '@/features/benchmark';
import { getSystemUsers, requireDeveloperPage } from '@/features/system';

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function SystemBatchLogsPage({ searchParams }: PageProps) {
  await requireDeveloperPage();
  const [filters, runs, users] = await Promise.all([
    searchParams,
    getBenchmarkRuns(),
    getSystemUsers(),
  ]);

  return (
    <BenchmarkRunsView
      runs={runs}
      users={users.map((u) => ({ id: u.id, email: u.email, name: u.name }))}
      yearParam={typeof filters.year === 'string' ? filters.year : undefined}
    />
  );
}
