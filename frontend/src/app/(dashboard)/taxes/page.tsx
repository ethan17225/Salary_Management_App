import { redirectIfPureAdmin } from '@/features/admin/services/guards';
import { TaxesDashboard } from '@/features/taxes';
import { db } from '@/lib/db';
import { getUserTodayIso } from '@/lib/today';

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function TaxesPage({ searchParams }: PageProps) {
  await redirectIfPureAdmin();
  const [filters, state, today] = await Promise.all([
    searchParams,
    db.getState(),
    getUserTodayIso(),
  ]);
  const yearParam = typeof filters.year === 'string' ? filters.year : undefined;

  return (
    <TaxesDashboard
      paycheques={state.paycheques}
      sources={state.sources}
      initialYear={yearParam}
      today={today}
    />
  );
}

