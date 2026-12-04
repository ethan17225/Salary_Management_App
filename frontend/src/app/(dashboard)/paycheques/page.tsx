import { redirectIfPureAdmin } from '@/features/admin/services/guards';
import { getPaychequesData, PaychequesView } from '@/features/paycheques';

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function PaychequesPage({ searchParams }: PageProps) {
  await redirectIfPureAdmin();
  const filters = await searchParams;
  const data = await getPaychequesData();

  return (
    <PaychequesView
      data={data}
      filters={{
        year: typeof filters.year === 'string' ? filters.year : undefined,
        month: typeof filters.month === 'string' ? filters.month : undefined,
        source: typeof filters.source === 'string' ? filters.source : undefined,
        q: typeof filters.q === 'string' ? filters.q : undefined,
      }}
    />
  );
}

