import { redirect } from 'next/navigation';
import { requireDeveloperPage } from '@/features/system';

export default async function LegacyImportLogsPage() {
  await requireDeveloperPage();
  redirect('/system/import-logs');
}
