'use client';

import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  AdjustmentsHorizontalIcon,
  BanknotesIcon,
  BuildingOffice2Icon,
  ChartPieIcon,
  ClipboardDocumentListIcon,
  CpuChipIcon,
  DocumentMagnifyingGlassIcon,
  DocumentTextIcon,
  ReceiptPercentIcon,
  ServerStackIcon,
  ShieldCheckIcon,
  Squares2X2Icon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import { AppShell, useAppShellMobile } from '@astryxdesign/core/AppShell';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { Text } from '@astryxdesign/core/Text';
import { BrandLogo } from '@/components/BrandLogo';
import { useDialogs } from '@/components/ui/dialog-provider';
import { roleBadge, withYearQuery } from '@/lib/utils';
import type { ActionState, PublicAppStatus, UserProfile } from '@/types/payday';

const USER_NAV_ITEMS = [
  {
    href: '/',
    label: 'Overview',
    keepYear: true,
    icon: Squares2X2Icon,
    match: (p: string) => p === '/',
  },
  {
    href: '/paycheques',
    label: 'Paycheques',
    keepYear: true,
    icon: BanknotesIcon,
    match: (p: string) => p.startsWith('/paycheques'),
  },
  {
    href: '/sources',
    label: 'Income sources',
    keepYear: true,
    icon: BuildingOffice2Icon,
    match: (p: string) => p.startsWith('/sources'),
  },
  {
    href: '/taxes',
    label: 'Tax intelligence',
    keepYear: true,
    icon: ReceiptPercentIcon,
    match: (p: string) => p.startsWith('/taxes'),
  },
  {
    href: '/allocations',
    label: 'Allocations',
    keepYear: true,
    icon: ChartPieIcon,
    match: (p: string) => p.startsWith('/allocations'),
  },
] as const;

const ADMIN_NAV_ITEMS = [
  {
    href: '/admin',
    label: 'Control center',
    icon: ShieldCheckIcon,
    match: (p: string) => p === '/admin',
  },
  {
    href: '/admin/controls',
    label: 'App controls',
    icon: AdjustmentsHorizontalIcon,
    match: (p: string) => p.startsWith('/admin/controls'),
  },
  {
    href: '/admin/inspector',
    label: 'Data inspector',
    icon: DocumentMagnifyingGlassIcon,
    match: (p: string) => p.startsWith('/admin/inspector'),
  },
  {
    href: '/admin/audit',
    label: 'Audit log',
    icon: ClipboardDocumentListIcon,
    match: (p: string) => p.startsWith('/admin/audit'),
  },
] as const;

const SYSTEM_SUB_ITEMS = [
  {
    href: '/system/import-logs',
    label: 'Import Logs',
    icon: DocumentTextIcon,
    match: (p: string) => p.startsWith('/system/import-logs'),
  },
  {
    href: '/system/batch-logs',
    label: 'Batch Logs',
    icon: CpuChipIcon,
    match: (p: string) => p.startsWith('/system/batch-logs'),
  },
  {
    href: '/system/users',
    label: 'Users',
    icon: UsersIcon,
    match: (p: string) => p.startsWith('/system/users'),
  },
] as const;

const HASH_ROUTES: Record<string, string> = {
  overview: '/',
  paycheques: '/paycheques',
  taxes: '/taxes',
  allocations: '/allocations',
  sources: '/sources',
};

function userInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function SystemDropdownNav({
  pathname,
  yearParam,
}: {
  pathname: string;
  yearParam: string | null;
}) {
  const inSystem = pathname.startsWith('/system');
  const [systemCollapsed, setSystemCollapsed] = useState(!inSystem);

  useEffect(() => {
    if (inSystem) setSystemCollapsed(false);
  }, [inSystem]);

  return (
    <SideNavItem
      label="System"
      icon={<ServerStackIcon className="size-[18px]" aria-hidden="true" />}
      isSelected={inSystem && systemCollapsed}
      onClick={() => setSystemCollapsed((prev) => !prev)}
      collapsible={{
        isCollapsed: systemCollapsed,
        onCollapsedChange: setSystemCollapsed,
      }}
    >
      {SYSTEM_SUB_ITEMS.map((sub) => {
        const IconComponent = sub.icon;
        return (
          <SideNavItem
            key={sub.href}
            label={sub.label}
            href={withYearQuery(sub.href, yearParam)}
            isSelected={sub.match(pathname)}
            icon={<IconComponent className="size-[17px]" aria-hidden="true" />}
          />
        );
      })}
    </SideNavItem>
  );
}

function SidebarNavContent({
  pathname,
  yearParam,
  user,
}: {
  pathname: string;
  yearParam: string | null;
  user: UserProfile | null;
}) {
  const isPureAdmin = Boolean(user && user.role === 'ADMIN' && !user.impersonated_by);
  const canSeeSystem = user?.role === 'DEVELOPER' || user?.role === 'ADMIN';

  if (isPureAdmin) {
    return (
      <>
        <SideNavSection title="ADMIN">
          {ADMIN_NAV_ITEMS.map((item) => {
            const IconComponent = item.icon;
            return (
              <SideNavItem
                key={item.href}
                label={item.label}
                href={item.href}
                isSelected={item.match(pathname)}
                icon={<IconComponent className="size-[18px]" aria-hidden="true" />}
              />
            );
          })}
        </SideNavSection>

        <SideNavSection title="SYSTEM">
          <SystemDropdownNav pathname={pathname} yearParam={yearParam} />
        </SideNavSection>
      </>
    );
  }

  return (
    <SideNavSection title="WORKSPACE">
      {USER_NAV_ITEMS.map((item) => {
        const active = item.match(pathname);
        const targetHref = item.keepYear ? withYearQuery(item.href, yearParam) : item.href;
        const IconComponent = item.icon;
        return (
          <SideNavItem
            key={item.href}
            label={item.label}
            href={targetHref}
            isSelected={active}
            icon={<IconComponent className="size-[18px]" aria-hidden="true" />}
          />
        );
      })}
      {canSeeSystem ? <SystemDropdownNav pathname={pathname} yearParam={yearParam} /> : null}
    </SideNavSection>
  );
}

function HashAndYearSync({
  pathname,
  activeSourceId,
  user,
}: {
  pathname: string;
  activeSourceId: number | null;
  user: UserProfile | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { openPaychequeDialog } = useDialogs();
  const yearParam = searchParams.get('year');
  const isPureAdmin = Boolean(user && user.role === 'ADMIN' && !user.impersonated_by);

  useEffect(() => {
    if (isPureAdmin) return;
    const handleHash = () => {
      const h = window.location.hash.slice(1);
      if (!h) return;
      if (h === 'add') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        openPaychequeDialog(null, activeSourceId);
        return;
      }
      if (HASH_ROUTES[h]) {
        router.replace(withYearQuery(HASH_ROUTES[h], yearParam));
        return;
      }
      const m = h.match(/^source\/(\d+)$/);
      if (m) router.replace(withYearQuery(`/sources/${m[1]}`, yearParam));
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [router, openPaychequeDialog, activeSourceId, yearParam, isPureAdmin]);

  return <SidebarNavContent pathname={pathname} yearParam={yearParam} user={user} />;
}

function BrandHeading({ isPureAdmin }: { isPureAdmin: boolean }) {
  const searchParams = useSearchParams();
  const yearParam = searchParams.get('year');
  return (
    <SideNavHeading
      icon={<BrandLogo size={36} />}
      heading="ChequeMate"
      subheading={isPureAdmin ? 'Admin console' : 'Salary, tax & income'}
      headingHref={isPureAdmin ? '/admin' : withYearQuery('/', yearParam)}
    />
  );
}

function SidebarAccountButton({
  user,
  badge,
  onOpenAccount,
}: {
  user: UserProfile;
  badge: { variant: 'orange' | 'teal' | 'neutral'; label: string } | null;
  onOpenAccount: () => void;
}) {
  const { closeMobileNav } = useAppShellMobile();
  return (
    <button
      type="button"
      onClick={() => {
        closeMobileNav();
        onOpenAccount();
      }}
      aria-label={`Account & settings — ${user.name}`}
      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] text-left cursor-pointer transition-colors hover:bg-[var(--color-background-muted)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
    >
      <span
        className="size-8 rounded-full bg-[var(--color-background-inverted)] text-[var(--avatar-fg)] text-[12px] font-semibold grid place-items-center shrink-0"
        aria-hidden="true"
      >
        {userInitials(user.name)}
      </span>
      <span className="min-w-0 flex-1 grid">
        <span className="flex items-center justify-between gap-1.5 min-w-0">
          <Text as="span" type="label" weight="semibold" maxLines={1}>
            {user.name}
          </Text>
          {badge ? <Badge variant={badge.variant} label={badge.label} /> : null}
        </span>
        <Text as="span" type="supporting" color="secondary" size="sm" maxLines={1}>
          {user.email}
        </Text>
      </span>
    </button>
  );
}

export function DashboardShell({
  user,
  appStatus,
  onStopImpersonation,
  children,
}: {
  user: UserProfile | null;
  appStatus?: PublicAppStatus | null;
  onStopImpersonation?: () => Promise<ActionState<UserProfile>>;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { openAccountDialog, toast, errorToast } = useDialogs();
  const [stoppingImp, setStoppingImp] = useState(false);

  const sourceMatch = pathname.match(/^\/sources\/(\d+)/);
  const activeSourceId = sourceMatch ? Number(sourceMatch[1]) : null;
  const isPureAdmin = Boolean(user && user.role === 'ADMIN' && !user.impersonated_by);
  const badge = user ? roleBadge(user.role) : null;

  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!tz) return;
    const encoded = encodeURIComponent(tz);
    const existing = document.cookie.split('; ').find((c) => c.startsWith('tz='));
    if (existing !== `tz=${encoded}`) {
      const secure = window.location.protocol === 'https:' ? '; secure' : '';
      document.cookie = `tz=${encoded}; path=/; max-age=31536000; samesite=lax${secure}`;
      if (!existing) router.refresh();
    }
  }, [router]);

  async function handleStopImpersonation() {
    if (stoppingImp || !onStopImpersonation) return;
    setStoppingImp(true);
    try {
      const result = await onStopImpersonation();
      if (!result.success) {
        errorToast(result.error, result.sessionExpired);
        return;
      }
      toast('Returned to your account');
      router.push(result.data?.role === 'ADMIN' ? '/admin' : '/system/users');
      router.refresh();
    } catch (err) {
      errorToast(err instanceof Error ? err.message : 'Could not restore your session.');
    } finally {
      setStoppingImp(false);
    }
  }

  const showImpersonationBanner = Boolean(user?.impersonated_by);
  const showMaintenanceBanner = Boolean(
    appStatus?.maintenance_mode &&
      (user?.role === 'ADMIN' || user?.impersonated_by?.role === 'ADMIN')
  );
  const showAnnouncement = Boolean(
    appStatus?.announcement_enabled && appStatus.announcement_text.trim()
  );

  const topBanner =
    showImpersonationBanner || showMaintenanceBanner || showAnnouncement ? (
      <div className="grid">
        {user?.impersonated_by ? (
          <Banner
            status="warning"
            container="section"
            collapsible={false}
            title={`Viewing as ${user.name} (${user.email} · ${user.role})`}
            description={`Impersonated by ${user.impersonated_by.email} (${user.impersonated_by.role}).`}
            endContent={
              onStopImpersonation ? (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  label={stoppingImp ? 'Returning…' : 'Return to my account'}
                  isLoading={stoppingImp}
                  onClick={() => void handleStopImpersonation()}
                />
              ) : null
            }
          />
        ) : null}
        {showMaintenanceBanner ? (
          <Banner
            status="error"
            container="section"
            collapsible={false}
            title="Maintenance mode is active"
            description={
              appStatus?.maintenance_message ||
              'Non-admin users are currently blocked from accessing the app.'
            }
            endContent={
              isPureAdmin ? (
                <Button
                  size="sm"
                  variant="secondary"
                  label="Manage controls"
                  href="/admin/controls"
                />
              ) : null
            }
          />
        ) : null}
        {showAnnouncement && appStatus ? (
          <Banner
            status={appStatus.announcement_status}
            container="section"
            collapsible={false}
            isDismissable
            title={appStatus.announcement_text}
          />
        ) : null}
      </div>
    ) : undefined;

  const sideNav = (
    <SideNav
      aria-label="ChequeMate workspace"
      header={
        <Suspense
          fallback={
            <SideNavHeading
              icon={<BrandLogo size={36} />}
              heading="ChequeMate"
              subheading={isPureAdmin ? 'Admin console' : 'Salary, tax & income'}
              headingHref={isPureAdmin ? '/admin' : '/'}
            />
          }
        >
          <BrandHeading isPureAdmin={isPureAdmin} />
        </Suspense>
      }
      footer={
        user ? (
          <div className="w-full">
            <SidebarAccountButton user={user} badge={badge} onOpenAccount={openAccountDialog} />
          </div>
        ) : undefined
      }
    >
      <Suspense fallback={<SidebarNavContent pathname={pathname} yearParam={null} user={user} />}>
        <HashAndYearSync pathname={pathname} activeSourceId={activeSourceId} user={user} />
      </Suspense>
    </SideNav>
  );

  return (
    <AppShell
      height="auto"
      variant="surface"
      contentPadding={0}
      banner={topBanner}
      sideNav={sideNav}
      mobileNav={{ breakpoint: 'lg' }}
    >
      <div className="pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] pb-[env(safe-area-inset-bottom,0px)]">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <div key={pathname} className="payday-route-enter">
            {children}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
