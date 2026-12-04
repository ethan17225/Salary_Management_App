import { redirect } from 'next/navigation';
import { requireDeveloperPage } from '@/features/system';

export default async function LegacyBenchmarkPage() {
  await requireDeveloperPage();
  redirect('/system/batch-logs');
}
