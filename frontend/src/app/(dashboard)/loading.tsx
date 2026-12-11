import { Card } from '@astryxdesign/core/Card';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardLoading() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading dashboard…</span>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="grid gap-2">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-32" />
        </div>
      </div>

      <Card padding={6}>
        <div className="grid gap-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-12 w-56 max-w-full" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="md:col-span-6 lg:col-span-3">
            <Card padding={5}>
              <div className="grid gap-2.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-4 w-40" />
              </div>
            </Card>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
        <div className="md:col-span-12 lg:col-span-8">
          <Card padding={5}>
            <div className="h-[340px] flex flex-col gap-4">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="flex-1 w-full" />
            </div>
          </Card>
        </div>
        <div className="md:col-span-12 lg:col-span-4 flex flex-col gap-4">
          <Card padding={5}>
            <div className="grid gap-3">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-7 w-40" />
              <Skeleton className="h-2.5 w-full" />
              <Skeleton className="h-4 w-44" />
            </div>
          </Card>
          <Card padding={5} height="100%">
            <div className="grid gap-3">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
