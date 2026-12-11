import { redirect } from 'next/navigation';
import { requireDeveloperPage } from '@/features/system';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function LegacyBenchmarkRunPage({ params }: PageProps) {
  await requireDeveloperPage();
  const { id } = await params;
  redirect(`/system/batch-logs/${encodeURIComponent(id)}`);
}
