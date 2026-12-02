import { Card } from '@astryxdesign/core/Card';
import { Skeleton } from '@/components/ui/skeleton';

export default function SourceDetailLoading() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading source details…</span>
      <div className="mb-3">
        <Skeleton className="h-7 w-32" />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="grid gap-2">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-4 w-60 max-w-full" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-9 w-36" />
        </div>
      </div>

      <Card padding={6}>
        <div className="grid gap-3">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-12 w-56 max-w-full" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="md:col-span-6 lg:col-span-3">
            <Card padding={5}>
              <div className="grid gap-2.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-4 w-40" />
              </div>
            </Card>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <Card padding={5}>
          <div className="grid gap-3">
            <Skeleton className="h-6 w-56" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        </Card>
      </div>
    </div>
  );
}
