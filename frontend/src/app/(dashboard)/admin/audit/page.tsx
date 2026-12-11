import { AdminAuditView, getAdminAuditLogs, requireAdminPage } from '@/features/admin';

export default async function AdminAuditPage() {
  await requireAdminPage();
  const logs = await getAdminAuditLogs({ limit: 200 });

  return <AdminAuditView logs={logs} />;
}
