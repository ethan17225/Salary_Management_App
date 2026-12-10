import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { DialogProvider } from '@/components/ui/dialog-provider';
import { isPureAdmin } from '@/features/admin/services/guards';
import { MaintenanceScreen } from '@/features/admin/components/maintenance-screen';
import { stopImpersonationAction, UserMenu } from '@/features/auth';
import { getPublicAppStatus } from '@/features/auth/services/get-app-status';
import { getCurrentUser } from '@/features/auth/services/get-current-user';
import { getPaychequesData, PaychequeDialog } from '@/features/paycheques';
import { SourceDialog } from '@/features/sources';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const [user, appStatus] = await Promise.all([getCurrentUser(), getPublicAppStatus()]);
  if (!user) {
    redirect('/login');
  }

  const isAdminActor = user.role === 'ADMIN' || user.impersonated_by?.role === 'ADMIN';
  if (appStatus.maintenance_mode && !isAdminActor) {
    return <MaintenanceScreen message={appStatus.maintenance_message} user={user} />;
  }

  const pureAdmin = isPureAdmin(user);
  const workspaceData = pureAdmin ? null : await getPaychequesData();

  return (
    <DialogProvider userRole={user.role}>
      <DashboardShell
        user={user}
        appStatus={appStatus}
        onStopImpersonation={user.impersonated_by ? stopImpersonationAction : undefined}
      >
        {children}
      </DashboardShell>
      {workspaceData ? (
        <>
          <PaychequeDialog
            sources={workspaceData.sources}
            paycheques={workspaceData.paycheques}
            allocations={workspaceData.allocations}
          />
          <SourceDialog sources={workspaceData.sources} />
        </>
      ) : null}
      <UserMenu user={user} />
    </DialogProvider>
  );
}
