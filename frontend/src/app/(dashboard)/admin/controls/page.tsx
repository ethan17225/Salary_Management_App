import {
  AdminControlsView,
  getAdminConfig,
  getAdminOverview,
  requireAdminPage,
} from '@/features/admin';
import { getSystemUsers } from '@/features/system';

export default async function AdminControlsPage() {
  await requireAdminPage();
  const [config, overview, users] = await Promise.all([
    getAdminConfig(),
    getAdminOverview(),
    getSystemUsers(),
  ]);

  return (
    <AdminControlsView
      initialConfig={config}
      environment={overview.system.environment}
      users={users.map((u) => ({ id: u.id, email: u.email, name: u.name }))}
    />
  );
}
