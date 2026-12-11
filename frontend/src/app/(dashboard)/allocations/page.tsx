import { redirectIfPureAdmin } from '@/features/admin/services/guards';
import { AllocationsDashboard } from '@/features/allocations';
import { db } from '@/lib/db';
import { getUserTodayIso } from '@/lib/today';

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function AllocationsPage({ searchParams }: PageProps) {
  await redirectIfPureAdmin();
  const [filters, state, today] = await Promise.all([
    searchParams,
    db.getState(),
    getUserTodayIso(),
  ]);
  const yearParam = typeof filters.year === 'string' ? filters.year : undefined;

  return (
    <AllocationsDashboard
      rules={state.allocations ?? []}
      paycheques={state.paycheques}
      sources={state.sources}
      initialYear={yearParam}
      today={today}
    />
  );
}

