import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { BackendUnavailableScreen } from '@/components/ui/backend-unavailable-screen';
import { DialogProvider } from '@/components/ui/dialog-provider';
import { isPureAdmin } from '@/features/admin/services/guards';
import { MaintenanceScreen } from '@/features/admin/components/maintenance-screen';
import { stopImpersonationAction, UserMenu } from '@/features/auth';
import { getPublicAppStatus } from '@/features/auth/services/get-app-status';
import { getAuthProviders } from '@/features/auth/services/get-auth-providers';
import { getCurrentUser } from '@/features/auth/services/get-current-user';
import { getPaychequesData, ImportDialog, PaychequeDialog } from '@/features/paycheques';
import { SourceDialog } from '@/features/sources';
import { CurrencyProvider } from '@/lib/currency-context';
import { getLoginRedirectTarget } from '@/lib/db';
import { BackendUnavailableError } from '@/lib/errors';
import type { PublicAppStatus, UserProfile } from '@/types/payday';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  let user: UserProfile | null;
  let appStatus: PublicAppStatus;
  try {
    [user, appStatus] = await Promise.all([getCurrentUser(), getPublicAppStatus()]);
  } catch (err) {
    if (err instanceof BackendUnavailableError) {
      return <BackendUnavailableScreen message={err.message} />;
    }
    throw err;
  }

  if (!user) {
    redirect(await getLoginRedirectTarget());
  }

  const isAdminActor = user.role === 'ADMIN' || user.impersonated_by?.role === 'ADMIN';
  if (appStatus.maintenance_mode && !isAdminActor) {
    return <MaintenanceScreen message={appStatus.maintenance_message} user={user} />;
  }

  const googleEnabled = (await getAuthProviders().catch(() => null))?.google ?? false;
  const pureAdmin = isPureAdmin(user);
  let workspaceData: Awaited<ReturnType<typeof getPaychequesData>> | null = null;
  if (!pureAdmin) {
    try {
      workspaceData = await getPaychequesData();
    } catch (err) {
      if (err instanceof BackendUnavailableError) {
        return <BackendUnavailableScreen message={err.message} />;
      }
      throw err;
    }
  }
  const paychequeCounts: Record<number, number> = {};
  for (const p of workspaceData?.paycheques ?? []) {
    paychequeCounts[p.source_id] = (paychequeCounts[p.source_id] ?? 0) + 1;
  }

  return (
    <CurrencyProvider currency={workspaceData?.currency ?? 'CAD'}>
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
          <SourceDialog sources={workspaceData.sources} paychequeCounts={paychequeCounts} />
          <ImportDialog sources={workspaceData.sources} />
        </>
      ) : null}
      <UserMenu
        user={user}
        currency={workspaceData?.currency ?? null}
        googleEnabled={googleEnabled}
      />
    </DialogProvider>
    </CurrencyProvider>
  );
}
