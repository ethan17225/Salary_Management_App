import { redirectIfPureAdmin } from '@/features/admin/services/guards';
import { getSourcesData, SourceGrid } from '@/features/sources';

export default async function SourcesPage() {
  await redirectIfPureAdmin();
  const summaries = await getSourcesData();

  return <SourceGrid summaries={summaries} />;
}

