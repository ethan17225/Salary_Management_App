import {
  AdminInspectorView,
  getAdminUserWorkspace,
  requireAdminPage,
} from '@/features/admin';
import { getSystemUsers } from '@/features/system';

type PageProps = {
  searchParams: Promise<{ userId?: string }>;
};

export default async function AdminInspectorPage({ searchParams }: PageProps) {
  const currentUser = await requireAdminPage();
  const [params, users] = await Promise.all([searchParams, getSystemUsers()]);

  const requestedId =
    params.userId && /^\d+$/.test(params.userId) ? Number(params.userId) : undefined;
  const fallbackUser = users.find((u) => u.role !== 'ADMIN') ?? users[0];
  const selectedId =
    requestedId && users.some((u) => u.id === requestedId) ? requestedId : fallbackUser?.id;

  const workspace = selectedId ? await getAdminUserWorkspace(selectedId) : null;

  return <AdminInspectorView currentUser={currentUser} users={users} workspace={workspace} />;
}
