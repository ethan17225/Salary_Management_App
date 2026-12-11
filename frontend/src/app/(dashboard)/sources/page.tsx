import { redirectIfPureAdmin } from '@/features/admin/services/guards';
import { getPaychequesData } from '@/features/paycheques';
import { getSourcesData, SourceGrid } from '@/features/sources';

export default async function SourcesPage() {
  await redirectIfPureAdmin();
  const [summaries, { currency }] = await Promise.all([getSourcesData(), getPaychequesData()]);

  return <SourceGrid summaries={summaries} currency={currency} />;
}
