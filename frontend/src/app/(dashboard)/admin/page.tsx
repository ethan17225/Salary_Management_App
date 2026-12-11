import { AdminOverviewView, getAdminOverview, requireAdminPage } from '@/features/admin';

export default async function AdminPage() {
  await requireAdminPage();
  const overview = await getAdminOverview();

  return <AdminOverviewView overview={overview} />;
}
