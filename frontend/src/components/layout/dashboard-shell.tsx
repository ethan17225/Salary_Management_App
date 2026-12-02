'use client';

import { Suspense, useEffect, type ReactNode } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  BanknotesIcon,
  BuildingOffice2Icon,
  ChartPieIcon,
  Cog6ToothIcon,
  ReceiptPercentIcon,
  Squares2X2Icon,
} from '@heroicons/react/24/outline';
import { AppShell } from '@astryxdesign/core/AppShell';
import { Divider } from '@astryxdesign/core/Divider';
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { Text } from '@astryxdesign/core/Text';
import { useDialogs } from '@/components/ui/dialog-provider';
import { cn } from '@/lib/utils';
import type { UserProfile } from '@/types/payday';

const NAV_ITEMS = [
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
    match: (p: string) => p.startsWith('/paycheques') || p.startsWith('/benchmark'),
  },
  {
    href: '/sources',
    label: 'Income sources',
    keepYear: false,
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

const HASH_ROUTES: Record<string, string> = {
  overview: '/',
  paycheques: '/paycheques',
  taxes: '/taxes',
  allocations: '/allocations',
  sources: '/sources',
};

function withYearParam(href: string, yearParam: string | null): string {
  if (!yearParam) return href;
  return `${href}?year=${encodeURIComponent(yearParam)}`;
}

function userInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function BrandBadge() {
  return (
    <span
      className="size-9 rounded-[10px] bg-[var(--color-accent)] text-[var(--color-on-accent)] grid place-items-center text-[17px] font-bold tracking-tight shrink-0"
      aria-hidden="true"
    >
      P
    </span>
  );
}

function SidebarNavContent({
  pathname,
  yearParam,
}: {
  pathname: string;
  yearParam: string | null;
}) {
  return (
    <SideNavSection title="WORKSPACE">
      {NAV_ITEMS.map((item) => {
        const active = item.match(pathname);
        const targetHref = item.keepYear ? withYearParam(item.href, yearParam) : item.href;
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
    </SideNavSection>
  );
}

function HashAndYearSync({
  pathname,
  activeSourceId,
}: {
  pathname: string;
  activeSourceId: number | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { openPaychequeDialog } = useDialogs();
  const yearParam = searchParams.get('year');

  useEffect(() => {
    const handleHash = () => {
      const h = window.location.hash.slice(1);
      if (!h) return;
      if (h === 'add') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        openPaychequeDialog(null, activeSourceId);
        return;
      }
      if (HASH_ROUTES[h]) {
        const dest =
          HASH_ROUTES[h] === '/sources'
            ? HASH_ROUTES[h]
            : withYearParam(HASH_ROUTES[h], yearParam);
        router.replace(dest);
        return;
      }
      const m = h.match(/^source\/(\d+)$/);
      if (m) router.replace(`/sources/${m[1]}`);
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [router, openPaychequeDialog, activeSourceId, yearParam]);

  return <SidebarNavContent pathname={pathname} yearParam={yearParam} />;
}

export function DashboardShell({
  user,
  children,
}: {
  user: UserProfile | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { openPaychequeDialog, openAccountDialog } = useDialogs();

  const sourceMatch = pathname.match(/^\/sources\/(\d+)/);
  const activeSourceId = sourceMatch ? Number(sourceMatch[1]) : null;

  const sideNav = (
    <SideNav
      aria-label="Payday workspace"
      header={
        <SideNavHeading
          icon={<BrandBadge />}
          heading="Payday"
          subheading="Salary & income"
          headingHref="/"
        />
      }
      footer={
        <div className="grid gap-3 w-full">
          <button
            type="button"
            onClick={() => openPaychequeDialog(null, activeSourceId)}
            className={cn(
              'w-full text-left rounded-[12px] p-3 transition-colors cursor-pointer',
              'bg-[var(--color-accent-soft)]',
              'hover:brightness-[0.98] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]'
            )}
          >
            <div className="font-semibold text-[13px] text-[var(--color-text-primary)]">
              Quick log
            </div>
            <div className="mt-1.5 flex items-center gap-2 text-[12px] text-[var(--color-text-secondary)]">
              <kbd className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-[6px] bg-[var(--color-background-surface)] border border-[var(--color-border-emphasized)] font-mono text-[11px] font-semibold text-[var(--color-text-primary)]">
                N
              </kbd>
              <span>logs a paycheque</span>
            </div>
          </button>

          <Divider />

          <div className="grid gap-1">
            <SideNavItem
              label="Settings"
              icon={<Cog6ToothIcon className="size-[18px]" aria-hidden="true" />}
              onClick={() => openAccountDialog()}
            />

            {user ? (
              <button
                type="button"
                onClick={() => openAccountDialog()}
                aria-label={`Account settings for ${user.name}`}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] text-left cursor-pointer transition-colors hover:bg-[var(--color-background-muted)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
              >
                <span
                  className="size-8 rounded-full bg-[var(--color-background-inverted)] text-[var(--avatar-fg)] text-[12px] font-semibold grid place-items-center shrink-0"
                  aria-hidden="true"
                >
                  {userInitials(user.name)}
                </span>
                <span className="min-w-0 grid">
                  <Text as="span" type="label" weight="semibold" maxLines={1}>
                    {user.name}
                  </Text>
                  <Text as="span" type="supporting" color="secondary" size="sm" maxLines={1}>
                    {user.email}
                  </Text>
                </span>
              </button>
            ) : null}
          </div>
        </div>
      }
    >
      <Suspense fallback={<SidebarNavContent pathname={pathname} yearParam={null} />}>
        <HashAndYearSync pathname={pathname} activeSourceId={activeSourceId} />
      </Suspense>
    </SideNav>
  );

  return (
    <AppShell
      height="auto"
      variant="surface"
      contentPadding={0}
      sideNav={sideNav}
      mobileNav={{ breakpoint: 'lg' }}
    >
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {children}
      </div>
    </AppShell>
  );
}
