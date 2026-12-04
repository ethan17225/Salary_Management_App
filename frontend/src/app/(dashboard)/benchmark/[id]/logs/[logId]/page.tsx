import { redirect } from 'next/navigation';
import { requireDeveloperPage } from '@/features/system';

type PageProps = {
  params: Promise<{ id: string; logId: string }>;
};

export default async function LegacyBenchmarkLogPage({ params }: PageProps) {
  await requireDeveloperPage();
  const { id, logId } = await params;
  redirect(`/system/batch-logs/${encodeURIComponent(id)}/logs/${encodeURIComponent(logId)}`);
}
