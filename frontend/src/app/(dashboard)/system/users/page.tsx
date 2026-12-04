import { getSystemUsers, requireDeveloperPage, SystemUsersView } from '@/features/system';

export default async function SystemUsersPage() {
  const user = await requireDeveloperPage();
  const users = await getSystemUsers();

  return <SystemUsersView currentUser={user} users={users} />;
}
