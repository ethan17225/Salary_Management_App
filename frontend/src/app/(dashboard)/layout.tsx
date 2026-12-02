import type { ReactNode } from 'react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { DialogProvider } from '@/components/ui/dialog-provider';
import { UserMenu } from '@/features/auth';
import { getPaychequesData, PaychequeDialog } from '@/features/paycheques';
import { SourceDialog } from '@/features/sources';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, sources, paycheques, allocations } = await getPaychequesData();

  return (
    <DialogProvider>
      <DashboardShell user={user}>{children}</DashboardShell>
      <PaychequeDialog sources={sources} paycheques={paycheques} allocations={allocations} />
      <SourceDialog sources={sources} />
      <UserMenu user={user} />
    </DialogProvider>
  );
}
