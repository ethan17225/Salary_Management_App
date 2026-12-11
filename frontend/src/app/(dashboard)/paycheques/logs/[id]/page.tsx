import { redirect } from 'next/navigation';
import { requireDeveloperPage } from '@/features/system';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function LegacyImportLogDetailPage({ params }: PageProps) {
  await requireDeveloperPage();
  const { id } = await params;
  redirect(`/system/import-logs/${encodeURIComponent(id)}`);
}
